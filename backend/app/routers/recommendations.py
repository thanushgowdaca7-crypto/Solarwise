"""Solar Recommendation Engine API routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.models.schemas import (
    RecommendationCalculateRequest,
    RecommendationCalculationResult,
)
from app.services.recommendation_engine import calculate_solar_recommendation

router = APIRouter(prefix="/recommendations", tags=["Solar Recommendation Engine"])


@router.post("/calculate", response_model=RecommendationCalculationResult)
def calculate_recommendation_endpoint(
    payload: RecommendationCalculateRequest,
) -> RecommendationCalculationResult:
    """Calculate feasible 1-20 kW solar configurations and recommend the best-fit option."""
    return calculate_solar_recommendation(
        location=payload.location,
        rooftop=payload.rooftop,
        consumption=payload.consumption,
    )
