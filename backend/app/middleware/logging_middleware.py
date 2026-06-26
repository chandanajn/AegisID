import os
import uuid
import time
import logging
from logging.handlers import RotatingFileHandler
import json
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

class JsonFormatter(logging.Formatter):
    def format(self, record):
        log_obj = {
            "timestamp": self.formatTime(record, self.datefmt),
            "level": record.levelname,
            "message": record.getMessage(),
            "logger": record.name,
        }
        if hasattr(record, "request_id"):
            log_obj["request_id"] = record.request_id
        if hasattr(record, "user_id"):
            log_obj["user_id"] = record.user_id
        if hasattr(record, "action"):
            log_obj["action"] = record.action
        return json.dumps(log_obj)

# Ensure logs directory
os.makedirs("logs", exist_ok=True)

logger = logging.getLogger("aegisid")
logger.setLevel(logging.INFO)

file_handler = RotatingFileHandler("logs/aegisid.log", maxBytes=10*1024*1024, backupCount=10)
file_handler.setFormatter(JsonFormatter())
logger.addHandler(file_handler)

console_handler = logging.StreamHandler()
console_handler.setFormatter(JsonFormatter())
logger.addHandler(console_handler)

class RequestTrackingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        request.state.request_id = request_id
        
        start_time = time.time()
        
        response = await call_next(request)
        
        process_time = time.time() - start_time
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time"] = f"{process_time:.4f}"
        
        # Log request summary
        log_extra = {"request_id": request_id}
        logger.info(f"{request.method} {request.url.path} - Status {response.status_code} ({process_time:.3f}s)", extra=log_extra)
        
        return response
