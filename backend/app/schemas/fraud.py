from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, Field

class FraudVerifyRequest(BaseModel):
    verification_types: List[str] = ["all"]  # biometric, demographic, document, qr, all
    priority: str = "normal"  # low, normal, high


class FraudVerifyResponse(BaseModel):
    verification_id: UUID
    status: str = "processing"
    estimated_completion: int = 15


class CheckResultItem(BaseModel):
    check_type: str
    check_name: str
    passed: bool
    score: float
    details: Dict[str, Any]
    evidence: List[str] = []


class FraudStatusResponse(BaseModel):
    verification_id: UUID
    aadhaar_id: UUID
    status: str  # pending, processing, completed, failed
    checks_completed: int
    total_checks: int
    results: List[CheckResultItem]
    overall_fraud_score: float
    fraud_determination: str
    recommendation: str


class FraudStatsCounts(BaseModel):
    clean: int
    suspicious: int
    fraudulent: int
    under_review: int


class MonthlyTrendItem(BaseModel):
    month: str
    total_verifications: int
    fraud_detected: int


class TopPatternItem(BaseModel):
    pattern: str
    count: int
    severity: str


class StateWiseFraudItem(BaseModel):
    state: str
    fraud_count: int
    total_count: int


class FraudStatsResponse(BaseModel):
    total_records: int
    fraud_stats: FraudStatsCounts
    monthly_trend: List[MonthlyTrendItem]
    top_fraud_patterns: List[TopPatternItem]
    state_wise_fraud: List[StateWiseFraudItem]


class RuleItem(BaseModel):
    field: str
    operator: str  # equals, contains, regex, gt, lt
    value: Any
    weight: float


class DetectionRulesSchema(BaseModel):
    rules: List[RuleItem]
    threshold: float


class FraudPatternCreate(BaseModel):
    pattern_name: str
    pattern_description: Optional[str] = None
    severity: str  # low, medium, high, critical
    detection_rules: DetectionRulesSchema


class FraudPatternResponse(BaseModel):
    id: UUID
    pattern_name: str
    pattern_description: Optional[str]
    severity: str
    detection_rules: Dict[str, Any]
    is_active: bool

    class Config:
        from_attributes = True
