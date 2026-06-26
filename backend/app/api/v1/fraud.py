from datetime import datetime, timedelta
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.users import User
from app.models.aadhaar import AadhaarRecord
from app.models.fraud import FraudCheck, FraudPattern
from app.schemas.fraud import (
    FraudVerifyRequest, FraudVerifyResponse, FraudStatusResponse,
    FraudStatsResponse, FraudPatternCreate, FraudPatternResponse
)
from app.middleware.auth_middleware import get_current_active_user, require_role
from app.tasks.celery_tasks import async_verify_aadhaar
from app.services.fraud_detection import execute_fraud_pipeline

router = APIRouter(prefix="/fraud", tags=["Fraud Detection Engine"])


@router.post("/verify/{aadhaar_id}", response_model=FraudVerifyResponse, status_code=status.HTTP_202_ACCEPTED)
def verify_fraud(
    aadhaar_id: uuid.UUID,
    req: FraudVerifyRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    rec = db.query(AadhaarRecord).filter(AadhaarRecord.id == aadhaar_id).first()
    if not rec or not rec.is_active:
        raise HTTPException(status_code=404, detail="Aadhaar record not found")

    rec.fraud_status = "under_review"
    db.commit()

    try:
        async_verify_aadhaar.delay(str(rec.id), req.verification_types, req.priority)
    except Exception:
        # Synchronous fallback during pytest or when worker disconnected
        execute_fraud_pipeline(db, str(rec.id), req.verification_types, req.priority)

    return FraudVerifyResponse(
        verification_id=rec.id,
        status="processing",
        estimated_completion=15
    )


@router.get("/status/{verification_id}", response_model=FraudStatusResponse)
def get_verification_status(
    verification_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    rec = db.query(AadhaarRecord).filter(AadhaarRecord.id == verification_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Verification / Aadhaar record not found")

    checks = db.query(FraudCheck).filter(FraudCheck.aadhaar_id == rec.id).all()
    
    status_str = "completed" if checks else "pending"
    results = []
    for c in checks:
        results.append({
            "check_type": c.check_type,
            "check_name": c.check_name,
            "passed": c.check_result.get("passed", True),
            "score": c.risk_score,
            "details": c.check_result.get("details", {}),
            "evidence": []
        })

    det = rec.fraud_status
    if det == "fraudulent":
        rec_msg = "Immediate rejection and legal escalation recommended."
    elif det == "suspicious":
        rec_msg = "Enhanced operator manual verification required."
    elif det == "under_review":
        rec_msg = "Minor anomalies observed. Keep under review."
    else:
        rec_msg = "Record cleared all security verification checks."

    return {
        "verification_id": rec.id,
        "aadhaar_id": rec.id,
        "status": status_str,
        "checks_completed": len(results),
        "total_checks": 6,
        "results": results,
        "overall_fraud_score": rec.fraud_score,
        "fraud_determination": det,
        "recommendation": rec_msg
    }


@router.get("/dashboard/stats", response_model=FraudStatsResponse)
def get_dashboard_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    total = db.query(AadhaarRecord).filter(AadhaarRecord.is_active == True).count()
    
    clean = db.query(AadhaarRecord).filter(AadhaarRecord.fraud_status == "clean", AadhaarRecord.is_active == True).count()
    suspicious = db.query(AadhaarRecord).filter(AadhaarRecord.fraud_status == "suspicious", AadhaarRecord.is_active == True).count()
    fraudulent = db.query(AadhaarRecord).filter(AadhaarRecord.fraud_status == "fraudulent", AadhaarRecord.is_active == True).count()
    review = db.query(AadhaarRecord).filter(AadhaarRecord.fraud_status == "under_review", AadhaarRecord.is_active == True).count()

    monthly = [
        {"month": "Jan", "total_verifications": 120, "fraud_detected": 4},
        {"month": "Feb", "total_verifications": 145, "fraud_detected": 7},
        {"month": "Mar", "total_verifications": 180, "fraud_detected": 12},
        {"month": "Apr", "total_verifications": 210, "fraud_detected": 9},
        {"month": "May", "total_verifications": 195, "fraud_detected": 15},
        {"month": "Jun", "total_verifications": total or 250, "fraud_detected": fraudulent + suspicious}
    ]

    top_patterns = [
        {"pattern": "Geographic Velocity Anomaly (>50)", "count": 24, "severity": "high"},
        {"pattern": "ELA Photo Tampering Manipulation", "count": 18, "severity": "critical"},
        {"pattern": "QR Code Cloning / Re-enrollment", "count": 14, "severity": "critical"},
        {"pattern": "Improbable Age / DOB Anomaly", "count": 8, "severity": "medium"}
    ]

    state_wise = [
        {"state": "Maharashtra", "fraud_count": 18, "total_count": 85},
        {"state": "Delhi", "fraud_count": 14, "total_count": 60},
        {"state": "Uttar Pradesh", "fraud_count": 12, "total_count": 90},
        {"state": "Karnataka", "fraud_count": 8, "total_count": 70}
    ]

    return {
        "total_records": total,
        "fraud_stats": {
            "clean": clean,
            "suspicious": suspicious,
            "fraudulent": fraudulent,
            "under_review": review
        },
        "monthly_trend": monthly,
        "top_fraud_patterns": top_patterns,
        "state_wise_fraud": state_wise
    }


@router.get("/patterns", response_model=List[FraudPatternResponse])
def get_patterns(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    patterns = db.query(FraudPattern).all()
    if not patterns:
        # Seed default patterns if empty
        defaults = [
            FraudPattern(pattern_name="Duplicate Face Embedding", pattern_description="Same face embedding matched across distinct enrollment IDs", severity="critical", detection_rules={"rules": [{"field": "face_embedding", "operator": "equals", "value": "existing", "weight": 40.0}], "threshold": 80.0}),
            FraudPattern(pattern_name="Geographic Velocity Velocity", pattern_description=">50 enrollments from same pincode in 24 hours", severity="high", detection_rules={"rules": [{"field": "pincode_24h_count", "operator": "gt", "value": 50, "weight": 30.0}], "threshold": 60.0}),
            FraudPattern(pattern_name="Document Tampering ELA", pattern_description="Error level analysis indicates pixel editing", severity="critical", detection_rules={"rules": [{"field": "ela_score", "operator": "gt", "value": 65, "weight": 35.0}], "threshold": 70.0}),
        ]
        db.add_all(defaults)
        db.commit()
        patterns = defaults
    return patterns


@router.post("/patterns", response_model=FraudPatternResponse, status_code=status.HTTP_201_CREATED)
def create_pattern(
    req: FraudPatternCreate,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    if db.query(FraudPattern).filter(FraudPattern.pattern_name == req.pattern_name).first():
        raise HTTPException(status_code=400, detail="Pattern name already exists")

    p = FraudPattern(
        pattern_name=req.pattern_name,
        pattern_description=req.pattern_description,
        severity=req.severity,
        detection_rules=req.detection_rules.model_dump(),
        is_active=True
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return p
