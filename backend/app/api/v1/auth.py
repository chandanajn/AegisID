from datetime import datetime, timedelta
import hashlib
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from app.database import get_db
from app.config import settings
from app.models.users import User, RefreshToken, AuditLog
from app.schemas.auth import (
    RegisterRequest, RegisterResponse, LoginRequest, LoginResponse,
    RefreshTokenRequest, RefreshTokenResponse, ForgotPasswordRequest,
    ResetPasswordRequest
)
from app.middleware.auth_middleware import create_access_token, get_current_user
from app.middleware.rate_limit import (
    check_auth_rate_limit, check_account_lockout,
    record_failed_login, reset_failed_login
)

router = APIRouter(prefix="/auth", tags=["Auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


@router.post("/register", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "127.0.0.1"
    check_auth_rate_limit(client_ip, "register", limit=3, window=3600)

    if db.query(User).filter(User.username == req.username).first():
        raise HTTPException(status_code=400, detail="Username already registered")
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        username=req.username,
        email=req.email,
        password_hash=get_password_hash(req.password),
        full_name=req.full_name,
        department=req.department,
        role="operator",
        is_active=False  # Awaiting admin approval
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    log = AuditLog(
        user_id=new_user.id,
        action="USER_REGISTER",
        resource_type="users",
        resource_id=str(new_user.id),
        ip_address=client_ip,
        user_agent=request.headers.get("User-Agent"),
        details={"username": new_user.username}
    )
    db.add(log)
    db.commit()

    return RegisterResponse(user_id=new_user.id, message="Registration successful. Awaiting admin approval.")


@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest, request: Request, db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "127.0.0.1"
    check_auth_rate_limit(client_ip, "login", limit=5, window=60)

    if check_account_lockout(req.username):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account locked due to too many failed login attempts. Try again in 15 minutes.")

    user = db.query(User).filter(User.username == req.username).first()
    if not user or not verify_password(req.password, user.password_hash):
        record_failed_login(req.username)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")

    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is inactive or pending approval")

    reset_failed_login(req.username)
    user.last_login = datetime.utcnow()

    # Generate tokens
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role})
    raw_refresh = str(uuid.uuid4())
    refresh_hash = hash_token(raw_refresh)
    
    expires_at = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    rf_record = RefreshToken(
        user_id=user.id,
        token_hash=refresh_hash,
        expires_at=expires_at,
        is_revoked=False
    )
    db.add(rf_record)
    
    # Audit log
    log = AuditLog(
        user_id=user.id,
        action="USER_LOGIN",
        resource_type="users",
        resource_id=str(user.id),
        ip_address=client_ip,
        user_agent=request.headers.get("User-Agent")
    )
    db.add(log)
    db.commit()

    permissions = ["read:aadhaar"]
    if user.role == "admin":
        permissions = ["read:aadhaar", "write:aadhaar", "delete:aadhaar", "admin:system"]
    elif user.role == "auditor":
        permissions = ["read:aadhaar", "read:reports", "read:audit"]
    elif user.role == "operator":
        permissions = ["read:aadhaar", "write:aadhaar"]

    return LoginResponse(
        access_token=access_token,
        refresh_token=raw_refresh,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user={
            "id": user.id,
            "username": user.username,
            "role": user.role,
            "permissions": permissions
        }
    )


@router.post("/refresh-token", response_model=RefreshTokenResponse)
def refresh_token(req: RefreshTokenRequest, db: Session = Depends(get_db)):
    token_hash = hash_token(req.refresh_token)
    record = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if not record or record.is_revoked or record.expires_at < datetime.utcnow():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token")

    user = db.query(User).filter(User.id == record.user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User inactive or not found")

    # Revoke old token
    record.is_revoked = True
    
    # Issue new tokens
    new_access = create_access_token(data={"sub": str(user.id), "role": user.role})
    new_raw_refresh = str(uuid.uuid4())
    new_rf_record = RefreshToken(
        user_id=user.id,
        token_hash=hash_token(new_raw_refresh),
        expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        is_revoked=False
    )
    db.add(new_rf_record)
    db.commit()

    return RefreshTokenResponse(
        access_token=new_access,
        refresh_token=new_raw_refresh,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.post("/logout")
def logout(request: Request, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Invalidate all active refresh tokens for the user or the specific token if passed in header
    db.query(RefreshToken).filter(RefreshToken.user_id == current_user.id).update({"is_revoked": True})
    
    client_ip = request.client.host if request.client else "127.0.0.1"
    log = AuditLog(
        user_id=current_user.id,
        action="USER_LOGOUT",
        resource_type="users",
        resource_id=str(current_user.id),
        ip_address=client_ip
    )
    db.add(log)
    db.commit()
    return {"message": "Logged out successfully"}


@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if user:
        # Simulate OTP generation & storing in Redis or DB
        pass
    return {"message": "If the email is registered, an OTP has been sent."}


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    # For simulation/demonstration, if token matches a mock OTP or user UUID
    user = db.query(User).first()  # In real implementation verify OTP token against Redis
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    user.password_hash = get_password_hash(req.new_password)
    db.commit()
    return {"message": "Password reset successfully"}
