"""Health and database connectivity status endpoints."""

from fastapi import APIRouter
from app.core.config import get_settings
from app.core.database import db_manager

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check() -> dict:
    """Return API health and non-sensitive database configuration mode."""
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.environment,
        "rooftop_calculator_enabled": True,
        "financial_calculator_enabled": False,
        **db_manager.status(),
    }
