"""Financial analysis API routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.models.schemas import (
    FinancialCalculateRequest,
    FinancialCalculationResult,
)
from app.services.financial_calculator import calculate_financial_analysis

router = APIRouter(prefix="/financial", tags=["Financial Analysis"])


@router.post("/calculate", response_model=FinancialCalculationResult)
def calculate_financial_endpoint(
    payload: FinancialCalculateRequest,
) -> FinancialCalculationResult:
    """Calculate solar installation cost, official PM Surya Ghar subsidy, and bill savings."""
    return calculate_financial_analysis(
        location=payload.location,
        rooftop=payload.rooftop,
        consumption=payload.consumption,
        installer_quote_inr=payload.installer_quote_inr,
    )
