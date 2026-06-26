import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, Float, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database import Base

class FraudCheck(Base):
    __tablename__ = "fraud_checks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    aadhaar_id = Column(UUID(as_uuid=True), ForeignKey("aadhaar_records.id", ondelete="CASCADE"), nullable=False, index=True)
    check_type = Column(String(50), nullable=False)  # document, qr, demographic, biometric, pattern, blacklist
    check_name = Column(String(100), nullable=False)
    check_result = Column(JSONB, nullable=False)
    risk_score = Column(Float, default=0.0, nullable=False)
    executed_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    aadhaar_record = relationship("AadhaarRecord", back_populates="fraud_checks")


class FraudPattern(Base):
    __tablename__ = "fraud_patterns"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    pattern_name = Column(String(100), unique=True, nullable=False)
    pattern_description = Column(Text, nullable=True)
    severity = Column(String(20), nullable=False)  # low, medium, high, critical
    detection_rules = Column(JSONB, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class BlacklistRecord(Base):
    __tablename__ = "blacklist_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    aadhaar_number = Column(String(12), nullable=True, index=True)
    mobile_number = Column(String(10), nullable=True, index=True)
    device_fingerprint = Column(String(255), nullable=True, index=True)
    ip_address = Column(String(50), nullable=True, index=True)
    reason = Column(Text, nullable=False)
    blacklisted_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    blacklisted_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    expires_at = Column(DateTime, nullable=True)
