"""Rooftop dimension, capacity calculation, PVGIS tilt, and Supabase persistence routes."""

from __future__ import annotations

from datetime import date
from uuid import uuid4

from fastapi import APIRouter, Query

from app.core.database import db_manager
from app.models.schemas import (
    AssessmentSummary,
    ConsumptionInput,
    RooftopCalculateRequest,
    RooftopCalculateResponse,
)
from app.services.pvgis import get_pvgis_optimal_estimate
from app.services.rooftop_calculator import calculate_rooftop_recommendation

router = APIRouter(prefix="/rooftop", tags=["Rooftop Sizing"])


@router.get("/pvgis-tilt")
def get_location_pvgis_tilt(
    latitude: float = Query(..., ge=-90.0, le=90.0),
    longitude: float = Query(..., ge=-180.0, le=180.0),
) -> dict:
    """Return PVGIS optimal tilt, azimuth, and specific annual yield for a pinned location."""
    estimate = get_pvgis_optimal_estimate(latitude, longitude)
    return {
        "latitude": latitude,
        "longitude": longitude,
        "optimal_tilt_deg": estimate.optimal_tilt_deg,
        "optimal_azimuth_deg": estimate.optimal_azimuth_deg,
        "specific_yield_kwh_per_kwp": estimate.specific_yield_kwh_per_kwp,
        "monthly_yield_per_kwp": estimate.monthly_yield_per_kwp,
        "source": estimate.source,
        "reference_orientation": "South",
    }


@router.post("/calculate", response_model=RooftopCalculateResponse)
def calculate_and_store_rooftop(payload: RooftopCalculateRequest) -> RooftopCalculateResponse:
    """Calculate terrace capacity, panel arrangement, tilt/orientation, and optionally persist to Supabase."""
    calculation = calculate_rooftop_recommendation(
        location=payload.location,
        rooftop=payload.rooftop,
        consumption=payload.consumption,
    )

    storage_mode = "local_fallback"
    assessment_id = payload.assessment_id

    if payload.persist:
        today = date.today().isoformat()
        existing = db_manager.get_assessment(assessment_id) if assessment_id else None

        recommended_kw = (
            calculation.consumption_comparison.recommended_capacity_kw
            if calculation.consumption_comparison.has_consumption_data
            else calculation.theoretical_capacity_kw
        )

        if existing:
            existing["location"] = payload.location.model_dump()
            existing["rooftop"] = payload.rooftop.model_dump()
            existing["rooftop_calculation"] = calculation.model_dump()
            if payload.consumption:
                existing["consumption"] = payload.consumption.model_dump()
            existing["updated_at"] = today
            existing["summary"]["city"] = payload.location.city
            existing["summary"]["state"] = payload.location.state
            existing["summary"]["discom"] = payload.location.discom
            existing["summary"]["property_type"] = payload.rooftop.property_type
            existing["summary"]["recommended_kw"] = recommended_kw
            existing["summary"]["updated_at"] = today
            storage_mode = db_manager.upsert_assessment(existing)
        else:
            assessment_id = assessment_id or f"sw-{uuid4().hex[:8]}"
            consumption_data = (
                payload.consumption.model_dump()
                if payload.consumption
                else ConsumptionInput(
                    monthly_bill_inr=6200,
                    monthly_units_kwh=640,
                    tariff_per_kwh_inr=8.4,
                    sanctioned_load_kw=6.0,
                    connection_phase="three_phase",
                    daytime_usage_share_pct=48,
                    backup_required=False,
                ).model_dump()
            )
            title = f"{payload.location.city} Rooftop Plan"
            summary = AssessmentSummary(
                id=assessment_id,
                title=title,
                property_type=payload.rooftop.property_type,
                city=payload.location.city,
                state=payload.location.state,
                discom=payload.location.discom,
                status="Draft",
                updated_at=today,
                recommended_kw=recommended_kw,
                estimated_annual_savings_inr=64800,
                payback_years=3.8,
            )
            record = {
                "id": assessment_id,
                "title": title,
                "status": "Draft",
                "updated_at": today,
                "location": payload.location.model_dump(),
                "rooftop": payload.rooftop.model_dump(),
                "rooftop_calculation": calculation.model_dump(),
                "consumption": consumption_data,
                "summary": summary.model_dump(),
            }
            storage_mode = db_manager.upsert_assessment(record)

        rooftop_mode = db_manager.upsert_rooftop_assessment(
            assessment_id=assessment_id,
            location=payload.location.model_dump(),
            rooftop=payload.rooftop.model_dump(),
            calculation=calculation.model_dump(),
        )
        if rooftop_mode == "supabase":
            storage_mode = "supabase"

    return RooftopCalculateResponse(
        assessment_id=assessment_id,
        storage_mode=storage_mode,
        calculation=calculation,
    )
