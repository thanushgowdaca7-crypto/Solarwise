"""Pydantic models for SolarWise API requests, rooftop sizing, and persistence."""

from __future__ import annotations

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


PropertyType = Literal["household", "small_business"]
RoofStyle = Literal["flat", "sloped"]
RoofMaterial = Literal["rcc_flat", "metal_sheet", "sloped_tile", "elevated_pergola"]
ShadingLevel = Literal["unshaded", "partial_morning", "partial_afternoon", "heavy_tree_cover"]
ConnectionPhase = Literal["single_phase", "three_phase"]
OrientationChoice = Literal["Auto", "South", "South-East", "South-West", "East", "West"]


class LocationInput(BaseModel):
    city: str = Field(..., examples=["Mysuru"])
    state: str = Field(..., examples=["Karnataka"])
    pincode: str = Field(..., examples=["570001"])
    address_label: str = Field(..., examples=["Gokulam 3rd Stage, Mysuru"])
    latitude: float = Field(..., examples=[12.2958])
    longitude: float = Field(..., examples=[76.6394])
    discom: str = Field(..., examples=["CESC Mysuru"])


class RooftopInput(BaseModel):
    property_type: PropertyType = "household"
    roof_style: RoofStyle = "flat"
    roof_type: RoofMaterial = "rcc_flat"
    terrace_length_m: float = Field(default=12.0, ge=2.0, le=200.0)
    terrace_width_m: float = Field(default=9.5, ge=2.0, le=200.0)
    manual_usable_area_m2: Optional[float] = Field(default=None, ge=1.0, le=40000.0)
    walkway_deduction_pct: float = Field(default=12.0, ge=0.0, le=50.0)
    maintenance_deduction_pct: float = Field(default=8.0, ge=0.0, le=40.0)
    inaccessible_deduction_pct: float = Field(default=10.0, ge=0.0, le=60.0)
    panel_wattage_w: int = Field(default=550, ge=250, le=800)
    panel_length_m: float = Field(default=2.278, ge=1.0, le=3.5)
    panel_width_m: float = Field(default=1.134, ge=0.7, le=2.0)
    preferred_orientation: OrientationChoice = "Auto"
    existing_roof_slope_deg: float = Field(default=15.0, ge=0.0, le=45.0)
    shading_level: ShadingLevel = "unshaded"
    obstructions: List[str] = Field(default_factory=list)


class ConsumptionInput(BaseModel):
    monthly_bill_inr: int = Field(..., ge=200, le=500000)
    monthly_units_kwh: int = Field(..., ge=30, le=100000)
    tariff_per_kwh_inr: float = Field(..., ge=1.0, le=25.0)
    sanctioned_load_kw: float = Field(..., ge=1.0, le=250.0)
    connection_phase: ConnectionPhase = "single_phase"
    daytime_usage_share_pct: int = Field(default=45, ge=10, le=95)
    backup_required: bool = False


class DeductionBreakdown(BaseModel):
    walkway_m2: float
    maintenance_m2: float
    inaccessible_m2: float
    total_deducted_m2: float
    total_deducted_pct: float


class PanelArrangement(BaseModel):
    rows: int
    cols: int
    module_orientation: Literal["Portrait", "Landscape"]
    row_pitch_gap_m: float
    col_gap_m: float
    summary_label: str


class TiltOrientationRecommendation(BaseModel):
    roof_style: RoofStyle
    recommended_tilt_deg: float
    recommended_orientation: str
    mysuru_reference_note: str
    pvgis_optimal_tilt_deg: float
    pvgis_optimal_azimuth_deg: float
    specific_yield_kwh_per_kwp: float
    monthly_yield_per_kwp: List[float]
    source: Literal["pvgis", "latitude_fallback"]
    design_disclaimer: str


class ConsumptionComparison(BaseModel):
    has_consumption_data: bool
    monthly_units_kwh: int
    annual_consumption_kwh: int
    consumption_target_kw: float
    sanctioned_load_kw: float
    recommended_capacity_kw: float
    recommended_panels: int
    estimated_annual_generation_kwh: int
    coverage_pct: int
    comparison_status: Literal["roof_exceeds_demand", "roof_matches_demand", "roof_constrained"]
    comparison_summary: str


class LayoutBox(BaseModel):
    x_m: float
    y_m: float
    width_m: float
    height_m: float
    label: str = ""
    kind: Literal["panel", "walkway", "reserved"]


class RooftopLayoutPreview(BaseModel):
    terrace_length_m: float
    terrace_width_m: float
    walkway_setback_m: float
    orientation_label: str
    reserved_zones: List[LayoutBox]
    panels: List[LayoutBox]


class RooftopCalculationResult(BaseModel):
    total_terrace_area_m2: float
    total_terrace_area_sqft: float
    usable_area_m2: float
    usable_area_sqft: float
    usable_area_source: Literal["deducted", "manual"]
    manual_area_clamped: bool
    deduction_breakdown: DeductionBreakdown
    panel_area_m2: float
    panel_wattage_w: int
    max_panels: int
    theoretical_capacity_kw: float
    occupied_panel_area_m2: float
    occupied_with_spacing_m2: float
    usable_area_utilization_pct: float
    arrangement: PanelArrangement
    tilt_recommendation: TiltOrientationRecommendation
    consumption_comparison: ConsumptionComparison
    layout_preview: RooftopLayoutPreview
    structural_disclaimer: str


class RooftopCalculateRequest(BaseModel):
    assessment_id: Optional[str] = None
    location: LocationInput
    rooftop: RooftopInput
    consumption: Optional[ConsumptionInput] = None
    persist: bool = True


class RooftopCalculateResponse(BaseModel):
    assessment_id: Optional[str] = None
    storage_mode: Literal["supabase", "local_fallback"]
    calculation: RooftopCalculationResult


class AssessmentSummary(BaseModel):
    id: str
    title: str
    property_type: PropertyType
    city: str
    state: str
    discom: str
    status: Literal["Draft", "Completed"]
    updated_at: str
    recommended_kw: float
    estimated_annual_savings_inr: int
    payback_years: float


class AssessmentCreate(BaseModel):
    title: str
    location: LocationInput
    rooftop: Optional[RooftopInput] = None
    consumption: Optional[ConsumptionInput] = None


class AssessmentUpdate(BaseModel):
    title: Optional[str] = None
    location: Optional[LocationInput] = None
    rooftop: Optional[RooftopInput] = None
    consumption: Optional[ConsumptionInput] = None
    status: Optional[Literal["Draft", "Completed"]] = None


class AssessmentDetail(BaseModel):
    id: str
    title: str
    status: Literal["Draft", "Completed"]
    updated_at: str
    location: LocationInput
    rooftop: RooftopInput
    rooftop_calculation: Optional[RooftopCalculationResult] = None
    consumption: ConsumptionInput
    summary: AssessmentSummary
