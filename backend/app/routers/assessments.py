"""Assessment CRUD endpoints backed by Supabase when configured or local fallback."""

from __future__ import annotations

from datetime import date
from uuid import uuid4

from fastapi import APIRouter, HTTPException

from app.core.database import db_manager
from app.models.schemas import (
    AssessmentCreate,
    AssessmentDetail,
    AssessmentSummary,
    AssessmentUpdate,
    ConsumptionInput,
    LocationInput,
    RooftopInput,
)
from app.services.rooftop_calculator import calculate_rooftop_recommendation

router = APIRouter(prefix="/assessments", tags=["Assessments"])


@router.get("", response_model=list[AssessmentSummary])
def list_assessments() -> list[AssessmentSummary]:
    """List saved and draft rooftop solar assessments."""
    rows = db_manager.list_assessments()
    return [AssessmentSummary(**row["summary"]) for row in rows if "summary" in row]


@router.get("/{assessment_id}", response_model=AssessmentDetail)
def get_assessment(assessment_id: str) -> AssessmentDetail:
    """Retrieve a single assessment by ID, computing rooftop sizing if not yet cached."""
    item = db_manager.get_assessment(assessment_id)
    if not item:
        raise HTTPException(status_code=404, detail="Assessment not found")

    if not item.get("rooftop_calculation"):
        calc = calculate_rooftop_recommendation(
            location=LocationInput(**item["location"]),
            rooftop=RooftopInput(**item["rooftop"]),
            consumption=ConsumptionInput(**item["consumption"]) if item.get("consumption") else None,
        )
        item["rooftop_calculation"] = calc.model_dump()
    return AssessmentDetail(**item)


@router.post("", response_model=AssessmentDetail, status_code=201)
def create_assessment(payload: AssessmentCreate) -> AssessmentDetail:
    """Create a new assessment draft and store rooftop calculation results."""
    new_id = f"sw-{uuid4().hex[:8]}"
    today = date.today().isoformat()

    rooftop = payload.rooftop or RooftopInput()
    consumption = payload.consumption or ConsumptionInput(
        monthly_bill_inr=6200,
        monthly_units_kwh=640,
        tariff_per_kwh_inr=8.4,
        sanctioned_load_kw=6.0,
        connection_phase="three_phase",
        daytime_usage_share_pct=48,
        backup_required=False,
    )

    calc = calculate_rooftop_recommendation(
        location=payload.location,
        rooftop=rooftop,
        consumption=consumption,
    )

    recommended_kw = (
        calc.consumption_comparison.recommended_capacity_kw
        if calc.consumption_comparison.has_consumption_data
        else calc.theoretical_capacity_kw
    )

    summary = AssessmentSummary(
        id=new_id,
        title=payload.title,
        property_type=rooftop.property_type,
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
        "id": new_id,
        "title": payload.title,
        "status": "Draft",
        "updated_at": today,
        "location": payload.location.model_dump(),
        "rooftop": rooftop.model_dump(),
        "rooftop_calculation": calc.model_dump(),
        "consumption": consumption.model_dump(),
        "summary": summary.model_dump(),
    }

    db_manager.upsert_assessment(record)
    db_manager.upsert_rooftop_assessment(
        assessment_id=new_id,
        location=record["location"],
        rooftop=record["rooftop"],
        calculation=record["rooftop_calculation"],
    )
    return AssessmentDetail(**record)


@router.patch("/{assessment_id}", response_model=AssessmentDetail)
def update_assessment(assessment_id: str, payload: AssessmentUpdate) -> AssessmentDetail:
    """Update assessment fields, recalculate rooftop sizing, and persist to Supabase/fallback."""
    record = db_manager.get_assessment(assessment_id)
    if not record:
        raise HTTPException(status_code=404, detail="Assessment not found")

    if payload.title is not None:
        record["title"] = payload.title
        record["summary"]["title"] = payload.title
    if payload.location is not None:
        record["location"] = payload.location.model_dump()
        record["summary"]["city"] = payload.location.city
        record["summary"]["state"] = payload.location.state
        record["summary"]["discom"] = payload.location.discom
    if payload.rooftop is not None:
        record["rooftop"] = payload.rooftop.model_dump()
        record["summary"]["property_type"] = payload.rooftop.property_type
    if payload.consumption is not None:
        record["consumption"] = payload.consumption.model_dump()
    if payload.status is not None:
        record["status"] = payload.status
        record["summary"]["status"] = payload.status

    calc = calculate_rooftop_recommendation(
        location=LocationInput(**record["location"]),
        rooftop=RooftopInput(**record["rooftop"]),
        consumption=ConsumptionInput(**record["consumption"]) if record.get("consumption") else None,
    )
    record["rooftop_calculation"] = calc.model_dump()
    record["summary"]["recommended_kw"] = (
        calc.consumption_comparison.recommended_capacity_kw
        if calc.consumption_comparison.has_consumption_data
        else calc.theoretical_capacity_kw
    )

    today = date.today().isoformat()
    record["updated_at"] = today
    record["summary"]["updated_at"] = today

    db_manager.upsert_assessment(record)
    db_manager.upsert_rooftop_assessment(
        assessment_id=assessment_id,
        location=record["location"],
        rooftop=record["rooftop"],
        calculation=record["rooftop_calculation"],
    )

    return AssessmentDetail(**record)
