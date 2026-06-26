from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, field_validator
from app.utils.validators import validate_password

class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str
    full_name: str = Field(..., min_length=2, max_length=100)
    department: Optional[str] = None

    @field_validator("password")
    @classmethod
    def check_password(cls, v: str) -> str:
        valid, msg = validate_password(v)
        if not valid:
            raise ValueError(msg)
        return v


class RegisterResponse(BaseModel):
    user_id: UUID
    message: str = "Registration successful. Awaiting admin approval."


class LoginRequest(BaseModel):
    username: str
    password: str


class UserPermissionsSchema(BaseModel):
    id: UUID
    username: str
    role: str
    permissions: List[str]


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int = 3600
    user: UserPermissionsSchema


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class RefreshTokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    expires_in: int = 3600


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def check_new_pwd(cls, v: str) -> str:
        valid, msg = validate_password(v)
        if not valid:
            raise ValueError(msg)
        return v


class UserSchema(BaseModel):
    id: UUID
    username: str
    email: str
    full_name: str
    role: str
    department: Optional[str]
    is_active: bool

    class Config:
        from_attributes = True
