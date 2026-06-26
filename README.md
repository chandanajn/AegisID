# AegisID - Production Aadhaar Fraud Detection & Ingestion System

AegisID is an enterprise-grade, production-ready Aadhaar forensic document ingestion, verification, and fraud detection system built to adhere to UIDAI regulatory compliance and strict data privacy standards.

---

## 🏛️ System Architecture & Tech Stack

### Backend Services
- **FastAPI**: High-performance asynchronous Python API server with structured JSON logging and distributed tracing (`request_id`).
- **PostgreSQL**: Relational database utilizing **SQLAlchemy 2.0 ORM** and **Alembic** migrations. Stores strict schema definitions for Users, Aadhaar records, Documents, Verification history, Fraud checks, Patterns, and Audit trails.
- **Redis**: High-speed broker and cache powering distributed **Rate Limiting** (sliding window / IP tracking) and JWT revocation checks.
- **Celery**: Distributed task queue handling heavy asynchronous background forensic computation (OCR extraction, face embedding diffs, ELA tampering checks).
- **MinIO**: Object storage gateway storing AES-256 encrypted raw PDF artifacts and compliance export dossiers.

### Frontend Portal
- **React 18 & TypeScript**: Strongly-typed modern UI framework powered by **Vite**.
- **Redux Toolkit & RTK Query**: Enterprise state management and automated API cache invalidation.
- **Material-UI (MUI v5)**: Rich glassmorphic dark-mode aesthetic featuring customized typography (**Outfit** & **Inter**).
- **Recharts**: Live Threat Intelligence KPI charts, velocity lines, and anomaly bar distributions.
- **React-PDF & HTML5-QR-Code**: In-browser document previewing and physical webcam QR scanning.

---

## 🔐 Security & Compliance Compliance

1. **Strict Aadhaar Masking**: All API responses, search catalogues, structured JSON audit logs, and telemetry breakdowns enforce strict masking (`XXXX-XXXX-1234`).
2. **Cryptographic Storage**: Raw demographic details and offline XML archives are encrypted at rest using **AES-256 (Fernet / CBC)**.
3. **Role-Based Access Control (RBAC)**: Enforces three distinct privilege tiers (`Admin`, `Operator`, `Auditor`).
4. **Immutable Audit Trail**: Every ingestion, preview, update, and regulatory export is recorded into PostgreSQL `audit_logs` with client origin IP and JSONB context.

---

## 🚀 Quickstart & Docker Compose Orchestration

### Prerequisites
- Docker & Docker Compose v2+ installed.

### Launch Cluster
Execute the following single command from the repository root:

```bash
docker compose up --build -d
```

This orchestrates all 6 containers:
1. `postgres` (Port 5432)
2. `redis` (Port 6379)
3. `minio` (Console 9001 / API 9000)
4. `backend` (Port 8000)
5. `celery_worker`
6. `frontend` (Port 3000)

---

## 🔑 Default Credentials & Access

### Database Credentials
- **User**: `postgres`
- **Password**: `chandana`
- **Database**: `aegisid`

### Portal User Tiers (Quick Dev Buttons in Login)
- **Admin**: `admin` / `Password@123` (Full RBAC governance & threat library editing)
- **Operator**: `operator_john` / `Password@123` (Ingestion & manual review verification queue)
- **Auditor**: `auditor_sarah` / `Password@123` (Immutable ledger queries & summary dossier exports)

---

## 📡 API Endpoints Overview

Swagger UI Interactive Docs available at: `http://localhost:8000/api/v1/docs`

| Prefix | Endpoint | Method | Description |
|---|---|---|---|
| `/auth` | `/register`, `/login`, `/refresh-token` | `POST` | JWT Bearer issuance & rate limit tracking |
| `/aadhaar` | `/upload` | `POST` | Multipart PDF/XML ingestion & Celery dispatch |
| `/aadhaar` | `/search` | `GET` | Multi-dimensional forensic catalogue filtering |
| `/aadhaar` | `/download/{id}` | `GET` | Secure encrypted PDF archive retrieval |
| `/fraud` | `/verify/{id}`, `/status/{id}` | `POST`/`GET` | 6-Layer neural pipeline status & scoring |
| `/fraud` | `/dashboard/stats` | `GET` | Live AI telemetry aggregation |
| `/reports` | `/audit-trail`, `/export` | `GET`/`POST` | Regulatory compliance logs |
| `/admin` | `/users`, `/system-health` | `GET` | Hardware monitoring & user approvals |

---

## 🧪 Automated Test Suite

Run unit and integration tests against SQLite in-memory dialect with simulated brokers:

```bash
cd backend
pytest tests/ -v
```
