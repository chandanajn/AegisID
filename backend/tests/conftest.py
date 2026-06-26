import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.dialects.postgresql import INET, JSONB, UUID

# SQLite compiler hooks for PostgreSQL specific types
@compiles(INET, 'sqlite')
def compile_inet_sqlite(type_, compiler, **kw):
    return "VARCHAR(50)"

@compiles(JSONB, 'sqlite')
def compile_jsonb_sqlite(type_, compiler, **kw):
    return "JSON"

@compiles(UUID, 'sqlite')
def compile_uuid_sqlite(type_, compiler, **kw):
    return "VARCHAR(36)"

from app.main import app
from app.database import Base, get_db
import app.models

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db_session, monkeypatch):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    # Mock MinIO upload/download
    monkeypatch.setattr("app.api.v1.aadhaar.upload_bytes_to_minio", lambda name, data, ct: ("mock_bucket/" + name, "mock_sha256"))
    monkeypatch.setattr("app.api.v1.aadhaar.download_bytes_from_minio", lambda path: b"%PDF-1.4 mock pdf content")
    monkeypatch.setattr("app.api.v1.aadhaar.get_presigned_download_url", lambda path: "http://mock-minio/signed-url")
    monkeypatch.setattr("app.api.v1.reports.upload_bytes_to_minio", lambda name, data, ct: ("mock_bucket/" + name, "mock_sha256"))
    monkeypatch.setattr("app.api.v1.reports.get_presigned_download_url", lambda path, expires_seconds=3600: "http://mock-minio/signed-url")

    # Mock Celery delay
    monkeypatch.setattr("app.tasks.celery_tasks.async_verify_aadhaar.delay", lambda *a, **kw: None)

    with TestClient(app) as c:
        yield c

    app.dependency_overrides.clear()

@pytest.fixture(scope="function")
def admin_auth_header(client, db_session):
    from app.models.users import User
    from app.api.v1.auth import get_password_hash
    u = User(username="admin_user", email="admin@test.com", password_hash=get_password_hash("Pass@123"), full_name="Admin", role="admin", is_active=True)
    db_session.add(u)
    db_session.commit()
    res = client.post("/api/v1/auth/login", json={"username": "admin_user", "password": "Pass@123"})
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

