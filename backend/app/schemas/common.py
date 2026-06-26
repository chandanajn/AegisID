from datetime import datetime
from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel

class AuditLogItem(BaseModel):
    id: UUID
    user_id: Optional[UUID]
    action: str
    resource_type: Optional[str]
    resource_id: Optional[str]
    ip_address: Optional[str]
    user_agent: Optional[str]
    details: Optional[Dict[str, Any]]
    created_at: datetime

    class Config:
        from_attributes = True


class AuditTrailResponse(BaseModel):
    total: int
    page: int
    per_page: int
    total_pages: int
    results: List[AuditLogItem]


class DateRangeSchema(BaseModel):
    start: Optional[str] = None
    end: Optional[str] = None


class ExportRequest(BaseModel):
    report_type: str  # fraud_summary, verification_stats, user_activity
    format: str = "csv"  # csv, pdf
    filters: Dict[str, Any] = {}
    date_range: Optional[DateRangeSchema] = None


class ExportResponse(BaseModel):
    report_id: UUID
    download_url: str
    expires_in: int = 3600


class UserRoleUpdate(BaseModel):
    role: str  # admin, operator, auditor


class MaintenanceToggle(BaseModel):
    enabled: bool


class SystemHealthResponse(BaseModel):
    status: str = "healthy"
    cpu_usage_pct: float
    memory_usage_pct: float
    disk_usage_pct: float
    active_db_connections: int
    redis_connected: bool
    celery_queue_length: int
