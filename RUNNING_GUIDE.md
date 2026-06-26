# 📖 Step-by-Step Running Guide: AegisID Production Fraud Detection System

This document provides a comprehensive, step-by-step guide to run, verify, and develop the **AegisID** application. You can run the entire cluster via **Docker Compose** (recommended) or run the **Backend** and **Frontend** individually in local development mode.

---

## 📋 Table of Contents
1. [Option A: One-Click Docker Compose Execution (Recommended)](#1-option-a-one-click-docker-compose-execution-recommended)
2. [Option B: Running the Backend Locally (Manual Python Dev Mode)](#2-option-b-running-the-backend-locally-manual-python-dev-mode)
3. [Option C: Running the Frontend Locally (Manual Vite Dev Mode)](#3-option-c-running-the-frontend-locally-manual-vite-dev-mode)
4. [🧪 Step-by-Step Walkthrough of System Features](#4--step-by-step-walkthrough-of-system-features)
5. [⚠️ Troubleshooting & FAQ](#5-️-troubleshooting--faq)

---

## 1. Option A: One-Click Docker Compose Execution (Recommended)

Docker Compose orchestrates all 6 required microservices (**PostgreSQL**, **Redis**, **MinIO**, **FastAPI Backend**, **Celery Async Worker**, and **React 18 Frontend**) in isolated container networks with automatic volume persistence.

### Step 1.1: Navigate to Project Root
Open PowerShell or Terminal and navigate to the project root directory:
```powershell
cd "C:\Users\JN Chandana\OneDrive\Desktop\AegisID"
```

### Step 1.2: Build and Start Containers
Run the Docker Compose orchestration command:
```bash
docker compose up --build -d
```
*(The `-d` flag runs all containers in background detached mode)*

### Step 1.3: Verify Running Services
Check that all 6 containers are healthy and running:
```bash
docker compose ps
```
You should see:
- `aegis-postgres` (Port 5432) -> Healthy
- `aegis-redis` (Port 6379) -> Healthy
- `aegis-minio` (Ports 9000 & 9001) -> Healthy
- `aegis-backend` (Port 8000) -> Running
- `aegis-celery-worker` -> Running
- `aegis-frontend` (Port 3000) -> Running

### Step 1.4: Access Live URLs
- 🌐 **Web Portal UI**: [http://localhost:3000](http://localhost:3000)
- ⚡ **Backend Interactive API Swagger**: [http://localhost:8000/api/v1/docs](http://localhost:8000/api/v1/docs)
- 🪣 **MinIO Object Console**: [http://localhost:9001](http://localhost:9001) *(Login: `minioadmin` / `minioadmin123`)*

---

## 2. Option B: Running the Backend Locally (Manual Python Dev Mode)

If you wish to modify backend Python code, debug API routes, or run automated `pytest` suites outside Docker:

### Step 2.1: Start Supporting Infrastructure
Ensure PostgreSQL, Redis, and MinIO containers are active (or install local instances):
```bash
docker compose up postgres redis minio -d
```

### Step 2.2: Navigate to Backend Directory
```powershell
cd "C:\Users\JN Chandana\OneDrive\Desktop\AegisID\backend"
```

### Step 2.3: Create and Activate Virtual Environment
```powershell
python -m venv venv
.\venv\Scripts\activate
```

### Step 2.4: Install Python Dependencies
```powershell
pip install -r requirements.txt
```

### Step 2.5: Apply Database Migrations (Alembic)
Initialize PostgreSQL tables (`users`, `aadhaar_records`, `documents`, `audit_logs`, etc.):
```powershell
alembic upgrade head
```

### Step 2.6: Start FastAPI Dev Server
Launch uvicorn with live code reload enabled:
```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 2.7: Run Automated Test Suite
Open a separate terminal in `backend/` and execute Pytest (runs seamlessly against SQLite in-memory):
```powershell
pytest tests/ -v
```

---

## 3. Option C: Running the Frontend Locally (Manual Vite Dev Mode)

If you wish to iterate on React UI components or customize Material-UI styles:

### Step 3.1: Navigate to Frontend Directory
```powershell
cd "C:\Users\JN Chandana\OneDrive\Desktop\AegisID\frontend"
```

### Step 3.2: Install Node Dependencies
Ensure Node.js 18+ is installed, then run:
```powershell
npm install
```

### Step 3.3: Launch Vite Dev Server
```powershell
npm run dev
```
The local server will start immediately at [http://localhost:3000](http://localhost:3000) with hot-module replacement (HMR).

---

## 4. 🧪 Step-by-Step Walkthrough of System Features

Once your stack is running at [http://localhost:3000](http://localhost:3000), follow these steps to test the entire lifecycle:

### Step 4.1: Portal Authentication (JWT + Rate Limiter)
1. On the login screen, click the **`Admin`** quick chip (fills `admin` / `Password@123`).
2. Click **`Authenticate Portal Access`**.
3. *Notice*: The sliding window rate limiter protects this endpoint. If you enter incorrect passwords 5 times, your account locks automatically!

### Step 4.2: Ingest Aadhaar Record & Scan QR
1. Click **`Aadhaar Management`** in the left sidebar, then select the **`Ingest New Record`** tab.
2. Drag and drop any test PDF file into the upload box.
3. (Optional) Click **`Scan Physical QR via Camera`** to activate your webcam and decode secure UIDAI QR codes directly into the metadata!
4. Click **`Submit & Trigger Fraud Pipeline`**.

### Step 4.3: Forensic Document Viewer
1. After upload, the app switches to **`Forensic Viewer Preview`**.
2. Use zoom controls or page navigation.
3. *Notice*: If the PDF is password-protected, the viewer catches the exception and renders a secure passcode prompt to decrypt the buffer in memory!

### Step 4.4: AI Threat Command & 6-Layer Verification
1. Click **`Verification Pipeline`** in the sidebar.
2. View records flagged as `under_review` or `suspicious`.
3. Click **`Layer Audit`** on any record to view the 6-layer neural breakdown telemetry:
   - **Layer 1**: Error Level Analysis (ELA) pixel manipulation score.
   - **Layer 2**: Cryptographic QR signature verification.
   - **Layer 3**: OCR demographic consistency check.
   - **Layer 4**: Face embedding duplicates.
   - **Layer 5**: Geographic velocity spike check.
   - **Layer 6**: Improbable age/DOB heuristic.

### Step 4.5: Regulatory Compliance Dossier & Audit Trail
1. Click **`Audit Trail Reports`** in the sidebar.
2. Filter events by user or action (e.g., `AADHAAR_UPLOAD`, `REPORT_EXPORT`).
3. Click **`Export Report (PDF)`** to download official regulatory dossiers generated via MinIO signed URLs.

---

## 5. ⚠️ Troubleshooting & FAQ

### Q1: `Port 3000` or `Port 8000` is already allocated
**Solution**: If another local service is using these ports, update the host port mapping in [docker-compose.yml](file:///c:/Users/JN%20Chandana/OneDrive/Desktop/AegisID/docker-compose.yml):
```yaml
ports:
  - "3001:3000" # Maps local 3001 to container 3000
```

### Q2: PostgreSQL connection refused during manual Alembic migration
**Solution**: Ensure the `postgres` container is healthy. Verify credentials match `config.py`:
- User: `postgres`
- Password: `chandana`
- Host: `localhost` (if running locally) or `postgres` (inside Docker network)

### Q3: Celery worker shows Redis connection timeout
**Solution**: Ensure Redis container is active on port `6379`. The backend automatically catches Redis network fallbacks during test runs so API requests do not hang.
