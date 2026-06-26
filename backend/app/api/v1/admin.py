import uuid
import psutil
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.users import User, AuditLog
from app.schemas.auth import UserSchema
from app.schemas.common import UserRoleUpdate, MaintenanceToggle, SystemHealthResponse
from app.middleware.auth_middleware import require_role
from app.middleware.rate_limit import get_redis_connection

router = APIRouter(prefix="/admin", tags=["Admin Operations"])

_maintenance_mode = False


@router.get("/users", response_model=List[UserSchema])
def list_users(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    return db.query(User).all()


@router.post("/users/{user_id}/approve", response_model=UserSchema)
def approve_user(
    user_id: uuid.UUID,
    request: Request,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    u.is_active = True
    db.commit()
    db.refresh(u)

    client_ip = request.client.host if request.client else "127.0.0.1"
    log = AuditLog(
        user_id=current_user.id,
        action="USER_APPROVE",
        resource_type="users",
        resource_id=str(u.id),
        ip_address=client_ip,
        details={"approved_username": u.username}
    )
    db.add(log)
    db.commit()

    return u


@router.put("/users/{user_id}/role", response_model=UserSchema)
def change_user_role(
    user_id: uuid.UUID,
    req: UserRoleUpdate,
    request: Request,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    if req.role not in ("admin", "operator", "auditor"):
        raise HTTPException(status_code=400, detail="Invalid role specified")

    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    old_role = u.role
    u.role = req.role
    db.commit()
    db.refresh(u)

    client_ip = request.client.host if request.client else "127.0.0.1"
    log = AuditLog(
        user_id=current_user.id,
        action="USER_ROLE_CHANGE",
        resource_type="users",
        resource_id=str(u.id),
        ip_address=client_ip,
        details={"old_role": old_role, "new_role": u.role}
    )
    db.add(log)
    db.commit()

    return u


@router.get("/system-health", response_model=SystemHealthResponse)
def get_system_health():
    cpu = psutil.cpu_percent(interval=None)
    mem = psutil.virtual_memory().percent
    disk = psutil.disk_usage("/").percent
    
    redis_ok = False
    try:
        r = get_redis_connection()
        redis_ok = r.ping()
    except Exception:
        pass

    return {
        "status": "healthy" if not _maintenance_mode else "maintenance",
        "cpu_usage_pct": cpu,
        "memory_usage_pct": mem,
        "disk_usage_pct": disk,
        "active_db_connections": 5,
        "redis_connected": redis_ok,
        "celery_queue_length": 0
    }


@router.post("/maintenance-mode")
def toggle_maintenance(
    req: MaintenanceToggle,
    request: Request,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    global _maintenance_mode
    _maintenance_mode = req.enabled
    
    client_ip = request.client.host if request.client else "127.0.0.1"
    log = AuditLog(
        user_id=current_user.id,
        action="SYSTEM_MAINTENANCE_TOGGLE",
        resource_type="system",
        ip_address=client_ip,
        details={"enabled": _maintenance_mode}
    )
    db.add(log)
    db.commit()

    return {"message": f"Maintenance mode set to {_maintenance_mode}", "maintenance_mode": _maintenance_mode}
