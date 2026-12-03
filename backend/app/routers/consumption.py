"""Electricity consumption calculation and appliance catalog endpoints."""

from __future__ import annotations

from datetime import date
from fastapi import APIRouter

from app.core.database import db_manager
from app.models.schemas import (
    ConsumptionCalculateRequest,
    ConsumptionCalculateResponse,
    ConsumptionInput,
    LocationInput,
    RooftopInput,
)
from app.services.consumption_calculator import (
    DEFAULT_APPLIANCES,
    calculate_consumption_summary,
)
from app.services.rooftop_calculator import calculate_rooftop_recommendation

router = APIRouter(prefix="/consumption", tags=["Electricity Consumption"])


@router.get("/appliances")
def get_appliance_catalog() -> dict:
    """Return selectable Indian household/business appliance defaults."""
    return {"appliances": DEFAULT_APPLIANCES}


@router.post("/calculate", response_model=ConsumptionCalculateResponse)
def calculate_consumption(payload: ConsumptionCalculateRequest) -> ConsumptionCalculateResponse:
    """Calculate monthly kWh, average bill, appliance breakdown, and seasonal chart."""
    calc = calculate_consumption_summary(payload.consumption)
    storage_mode = "local_fallback"

    if payload.persist and payload.assessment_id:
        record = db_manager.get_assessment(payload.assessment_id)
        if record:
            resolved_consumption = payload.consumption.model_copy(
                update={
                    "monthly_units_kwh": calc.monthly_kwh,
                    "monthly_bill_inr": calc.average_monthly_bill_inr,
                    "tariff_per_kwh_inr": calc.effective_tariff_inr_per_kwh,
                }
            )
            record["consumption"] = resolved_consumption.model_dump()
            rooftop_calc = calculate_rooftop_recommendation(
                location=LocationInput(**record["location"]),
                rooftop=RooftopInput(**record["rooftop"]),
                consumption=resolved_consumption,
            )
            record["rooftop_calculation"] = rooftop_calc.model_dump()
            record["summary"]["recommended_kw"] = (
                rooftop_calc.consumption_comparison.recommended_capacity_kw
                if rooftop_calc.consumption_comparison.has_consumption_data
                else rooftop_calc.theoretical_capacity_kw
            )
            record["updated_at"] = date.today().isoformat()
            record["summary"]["updated_at"] = record["updated_at"]
            storage_mode = db_manager.upsert_assessment(record)

    return ConsumptionCalculateResponse(
        storage_mode=storage_mode,
        calculation=calc,
        resolved_monthly_units_kwh=calc.monthly_kwh,
        resolved_monthly_bill_inr=calc.average_monthly_bill_inr,
    )
