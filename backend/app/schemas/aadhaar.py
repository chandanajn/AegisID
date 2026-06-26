from datetime import datetime
from typing import Optional, List, Any
from uuid import UUID
from pydantic import BaseModel, Field

class AadhaarUploadMetadata(BaseModel):
    source: str = Field("digital_download")  # physical_scan, digital_download, api_fetch
    operator_notes: Optional[str] = None


class AadhaarUploadResponse(BaseModel):
    id: UUID
    aadhaar_number: str  # Masked format XXXX-XXXX-1234
    processing_status: str = "pending_verification"
    estimated_verification_time: int = 30


class VerificationStatusSchema(BaseModel):
    biometric: bool
    demographic: bool
    document: bool
    qr: bool


class AadhaarRecordResponse(BaseModel):
    id: UUID
    aadhaar_number: str  # Masked
    name: str
    date_of_birth: Optional[str]
    gender: Optional[str]
    address: Optional[str]
    district: Optional[str]
    state: Optional[str]
    pincode: Optional[str]
    mobile_number: Optional[str]
    email: Optional[str]
    father_name: Optional[str]
    photo_url: Optional[str]
    verification_status: VerificationStatusSchema
    verification_score: float
    fraud_status: str
    fraud_score: float
    last_verified_at: Optional[datetime]
    enrollment_number: Optional[str]
    enrollment_date: Optional[datetime]
    version: int

    class Config:
        from_attributes = True


class AadhaarUpdateRequest(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    mobile_number: Optional[str] = None
    email: Optional[str] = None
    update_reason: str = Field(...)


class AadhaarUpdateResponse(BaseModel):
    id: UUID
    message: str = "Update request submitted for verification"
    verification_id: UUID


class AadhaarSearchResponse(BaseModel):
    total: int
    page: int
    per_page: int
    total_pages: int
    results: List[AadhaarRecordResponse]
