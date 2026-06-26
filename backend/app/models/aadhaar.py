import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, Integer, Float, DateTime, ForeignKey, Text, CheckConstraint, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database import Base

class AadhaarRecord(Base):
    __tablename__ = "aadhaar_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    aadhaar_number = Column(String(12), unique=True, nullable=False, index=True)
    name = Column(String(150), nullable=False)
    date_of_birth = Column(String(20), nullable=True)  # Stored as string YYYY-MM-DD or DD/MM/YYYY
    gender = Column(String(20), nullable=True)  # Male, Female, Transgender
    address = Column(Text, nullable=True)
    district = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    pincode = Column(String(10), nullable=True)
    mobile_number = Column(String(10), nullable=True)
    email = Column(String(100), nullable=True)
    father_name = Column(String(150), nullable=True)
    
    photo_url = Column(Text, nullable=True)
    signature_url = Column(Text, nullable=True)
    fingerprint_template = Column(Text, nullable=True)
    iris_template = Column(Text, nullable=True)
    
    qr_code_data = Column(JSONB, nullable=True)
    xml_data = Column(Text, nullable=True)
    pdf_url = Column(Text, nullable=True)
    
    is_biometric_verified = Column(Boolean, default=False, nullable=False)
    is_demographic_verified = Column(Boolean, default=False, nullable=False)
    is_document_verified = Column(Boolean, default=False, nullable=False)
    is_qr_verified = Column(Boolean, default=False, nullable=False)
    
    verification_score = Column(Float, default=0.0, nullable=False, index=True)
    fraud_status = Column(String(30), default="under_review", nullable=False, index=True)  # clean, suspicious, fraudulent, under_review
    fraud_score = Column(Float, default=0.0, nullable=False)
    fraud_reasons = Column(JSONB, nullable=True)
    last_verified_at = Column(DateTime, nullable=True)
    
    enrollment_number = Column(String(20), unique=True, nullable=True)
    enrollment_date = Column(DateTime, nullable=True, index=True)
    
    last_updated_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    last_updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    version = Column(Integer, default=1, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    documents = relationship("Document", back_populates="aadhaar_record", cascade="all, delete-orphan")
    fraud_checks = relationship("FraudCheck", back_populates="aadhaar_record", cascade="all, delete-orphan")

    __table_args__ = (
        CheckConstraint("aadhaar_number ~ '^[0-9]{12}$'", name="check_valid_aadhaar_number"),
        CheckConstraint("mobile_number IS NULL OR mobile_number ~ '^[0-9]{10}$'", name="check_valid_mobile_number"),
        Index("idx_state_district", "state", "district"),
    )


class Document(Base):
    __tablename__ = "documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    aadhaar_id = Column(UUID(as_uuid=True), ForeignKey("aadhaar_records.id", ondelete="CASCADE"), nullable=False, index=True)
    document_type = Column(String(50), nullable=False)  # aadhaar_pdf, photo, signature, supporting_document
    file_name = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    mime_type = Column(String(100), nullable=False)
    storage_path = Column(String(500), nullable=False)
    checksum = Column(String(100), nullable=False)
    is_encrypted = Column(Boolean, default=True, nullable=False)
    uploaded_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    aadhaar_record = relationship("AadhaarRecord", back_populates="documents")
