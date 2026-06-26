from celery import Celery
from app.config import settings
from app.database import SessionLocal
from app.services.fraud_detection import execute_fraud_pipeline

celery_app = Celery(
    "aegis_tasks",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Kolkata",
    enable_utc=True,
)

@celery_app.task(name="tasks.verify_aadhaar", bind=True, max_retries=3)
def async_verify_aadhaar(self, aadhaar_id: str, verification_types: list, priority: str):
    db = SessionLocal()
    try:
        result = execute_fraud_pipeline(db, aadhaar_id, verification_types, priority)
        return result
    except Exception as exc:
        db.rollback()
        raise self.retry(exc=exc, countdown=10)
    finally:
        db.close()
