"""Reference city, DISCOM, and placeholder recommendation/financial routes."""

from fastapi import APIRouter
from app.data.placeholder import (
    PLACEHOLDER_FINANCIAL,
    PLACEHOLDER_RECOMMENDATION,
    REFERENCE_CITIES,
)

router = APIRouter(tags=["Reference & Placeholders"])


@router.get("/reference/cities")
def list_reference_cities() -> dict:
    """Return preset Indian cities and DISCOMs for quick map selection."""
    return {"cities": REFERENCE_CITIES}


@router.get("/recommendations/placeholder")
def get_placeholder_recommendation() -> dict:
    """Return placeholder solar recommendation dashboard payload."""
    return PLACEHOLDER_RECOMMENDATION


@router.get("/financial/placeholder")
def get_placeholder_financial_analysis() -> dict:
    """Return placeholder financial analysis payload."""
    return PLACEHOLDER_FINANCIAL
