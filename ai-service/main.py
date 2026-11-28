"""
Innovation & Collaboration Hub - FastAPI AI Microservice
Manages skills, team matching, idea evaluation, and AI mentoring.
"""

import os
import hmac
import logging
import sys
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from dotenv import load_dotenv
from datetime import datetime, timezone
import time

# Load env vars FIRST so routers/services can read them at import time
load_dotenv()

from services.provider_factory import validate_provider_startup

validate_provider_startup()

from routers.skills import router as skills_router
from routers.matching import router as matching_router
from routers.evaluation import router as evaluation_router
from routers.mentor import router as mentor_router
from routers.generator import router as generator_router
from utils.db import check_db_health, close_db


# Configure logging
logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO"),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

is_prod = os.getenv("ENV", "development").strip().lower() == "production"

# Initialize FastAPI app
app = FastAPI(
    title="Innovation & Collaboration Hub - AI Service",
    description="AI microservice for skills engine, team matching, and idea evaluation",
    version="1.0.0",
    docs_url=None if is_prod else "/docs",
    redoc_url=None if is_prod else "/redoc",
    openapi_url=None if is_prod else "/openapi.json",
)

# CORS configuration
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5000").split(",")
allowed_origins = [origin.strip() for origin in allowed_origins]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key"],
)

PUBLIC_PATHS = {"/", "/health", "/version"}
DEV_DOC_PATHS = {"/docs", "/redoc", "/openapi.json"}


@app.middleware("http")
async def verify_service_api_key(request: Request, call_next):
    """Require X-API-Key for internal service-to-service calls when configured or in production."""
    path = request.url.path
    if request.method == "OPTIONS" or path in PUBLIC_PATHS or (not is_prod and path in DEV_DOC_PATHS):
        return await call_next(request)

    expected_key = os.getenv("AI_SERVICE_API_KEY", "").strip()
    if not expected_key:
        if is_prod:
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={"detail": "AI service authentication is not configured."},
            )
        return await call_next(request)

    provided_key = request.headers.get("X-API-Key", "")
    if not provided_key or not hmac.compare_digest(provided_key, expected_key):
        return JSONResponse(
            status_code=status.HTTP_401_UNAUTHORIZED,
            content={"detail": "Invalid or missing service API key."},
        )

    return await call_next(request)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log request processing time."""
    start_time = time.time()
    try:
        response = await call_next(request)
    except Exception as e:
        logger.error(f"Unhandled error: {str(e)}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal server error"}
        )
    
    duration = time.time() - start_time
    response.headers["X-Process-Time"] = str(duration)
    logger.info(f"{request.method} {request.url.path} - {response.status_code} ({duration:.3f}s)")
    return response

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors."""
    logger.warning(f"Validation error on {request.url.path}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Request validation failed",
            **({"errors": exc.errors()} if not is_prod else {}),
        },
    )


app.include_router(skills_router)
app.include_router(matching_router)
app.include_router(evaluation_router)
app.include_router(mentor_router)
app.include_router(generator_router)
logger.info("Skills, Matching, Evaluation, Mentor, and Generator routers registered")

@app.on_event("startup")
async def startup():
    """Initialize on startup."""
    from services.provider_factory import get_provider_status

    provider_status = get_provider_status()
    logger.info("Application starting up")
    logger.info(
        "AI provider: requested=%s active=%s live=%s fallback=%s",
        provider_status["requested_provider"],
        provider_status["active_provider"],
        provider_status["is_live"],
        provider_status["fallback_applied"],
    )
    try:
        if check_db_health():
            logger.info("Database connection verified")
    except Exception as e:
        logger.warning(f"Database check failed: {str(e)}")

@app.on_event("shutdown")
async def shutdown():
    """Cleanup on shutdown."""
    logger.info("Application shutting down")
    try:
        close_db()
    except Exception:
        pass


@app.get("/")
def root():
    """Service information endpoint."""
    return {
        "service": "AI Microservice",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Liveness and readiness probe for the AI microservice."""
    return {
        "status": "healthy",
        "service": "ai-service",
        "timestamp": __import__('datetime').datetime.utcnow().isoformat()
    }


@app.get("/version")
def get_version():
    """Get API version."""
    return {"version": "1.0.0"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=os.getenv("ENV", "development") == "development"
    )

