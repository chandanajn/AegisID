from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.middleware.logging_middleware import RequestTrackingMiddleware
from app.utils.exceptions import AegisException
from app.api.v1 import auth, aadhaar, fraud, reports, admin

app = FastAPI(
    title="AegisID - Aadhaar Fraud Detection & Management System",
    description="Production-grade Aadhaar fraud detection system with async verification pipelines, encryption, and strict masking compliance.",
    version="1.0.0",
    docs_url="/api/v1/docs",
    redoc_url="/api/v1/redoc",
    openapi_url="/api/v1/openapi.json"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins if settings.cors_origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request tracking middleware
app.add_middleware(RequestTrackingMiddleware)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    request_id = getattr(request.state, "request_id", "unknown")
    if isinstance(exc, AegisException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": exc.message, "request_id": request_id}
        )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"error": "An unexpected internal server error occurred.", "detail": str(exc), "request_id": request_id}
    )

# Include Routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(aadhaar.router, prefix="/api/v1")
app.include_router(fraud.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "service": "AegisID Backend"}
