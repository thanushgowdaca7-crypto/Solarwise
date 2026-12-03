"""Pydantic models for SolarWise API requests, rooftop sizing, and persistence."""

from __future__ import annotations

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


PropertyType = Literal["household", "small_business"]
RoofStyle = Literal["flat", "sloped"]
RoofMaterial = Literal["rcc_flat", "metal_sheet", "sloped_tile", "elevated_pergola"]
ShadingLevel = Literal["unshaded", "partial_morning", "partial_afternoon", "heavy_tree_cover"]
SunlightLevel = Literal["mostly_sunny", "partially_shaded", "mostly_shaded"]
ObstacleKind = Literal["water_tank", "nearby_building", "trees", "staircase_room"]
ObstaclePosition = Literal["North", "South", "East", "West", "Center"]
ConnectionPhase = Literal["single_phase", "three_phase"]
OrientationChoice = Literal["Auto", "South", "South-East", "South-West", "East", "West"]
ConsumerType = Literal["residential", "commercial"]
ConsumptionInputMode = Literal["bill", "appliances"]
SeasonalVariation = Literal["steady", "summer_peak", "monsoon_dip", "winter_peak"]


class LocationInput(BaseModel):
    city: str = Field(..., examples=["Mysuru"])
    state: str = Field(..., examples=["Karnataka"])
    pincode: str = Field(..., examples=["570001"])
    address_label: str = Field(..., examples=["Gokulam 3rd Stage, Mysuru"])
    latitude: float = Field(..., examples=[12.2958])
    longitude: float = Field(..., examples=[76.6394])
    discom: str = Field(..., examples=["CESC Mysuru"])


class ObstacleDetail(BaseModel):
    kind: ObstacleKind
    height_m: float = Field(default=2.0, ge=0.3, le=30.0)
    distance_m: float = Field(default=1.5, ge=0.0, le=50.0)
    position: ObstaclePosition = "North"


class RooftopInput(BaseModel):
    property_type: PropertyType = "household"
    roof_style: RoofStyle = "flat"
    roof_type: RoofMaterial = "rcc_flat"
    terrace_length_m: float = Field(default=12.0, ge=2.0, le=200.0)
    terrace_width_m: float = Field(default=9.5, ge=2.0, le=200.0)
    no_obstacles: bool = False
    obstacle_details: List[ObstacleDetail] = Field(default_factory=list)
    sunlight_level: SunlightLevel = "mostly_sunny"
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


class MonthlyBillRecord(BaseModel):
    id: str
    month_label: str = Field(..., min_length=1, max_length=32)
    units_kwh: Optional[float] = Field(default=None, ge=0.0, le=100000.0)
    bill_inr: Optional[float] = Field(default=None, ge=0.0, le=500000.0)


class ApplianceSelection(BaseModel):
    key: str
    name: str
    selected: bool = False
    quantity: int = Field(default=1, ge=0, le=100)
    daily_hours: float = Field(default=4.0, ge=0.0, le=24.0)
    wattage_w: int = Field(default=100, ge=5, le=10000)


class ConsumptionInput(BaseModel):
    monthly_bill_inr: int = Field(default=6200, ge=0, le=500000)
    monthly_units_kwh: int = Field(default=640, ge=0, le=100000)
    tariff_per_kwh_inr: float = Field(default=8.4, ge=1.0, le=25.0)
    sanctioned_load_kw: float = Field(default=6.0, ge=1.0, le=250.0)
    connection_phase: ConnectionPhase = "single_phase"
    daytime_usage_share_pct: int = Field(default=45, ge=10, le=95)
    backup_required: bool = False
    input_mode: ConsumptionInputMode = "bill"
    consumer_type: ConsumerType = "residential"
    bill_knows_units: bool = True
    tariff_supplied: bool = True
    seasonal_variation: SeasonalVariation = "steady"
    monthly_records: List[MonthlyBillRecord] = Field(default_factory=list)
    appliances: List[ApplianceSelection] = Field(default_factory=list)
    uploaded_bill_name: Optional[str] = None


class ApplianceContribution(BaseModel):
    key: str
    name: str
    quantity: int
    daily_hours: float
    monthly_kwh: float
    share_pct: float


class MonthlyConsumptionPoint(BaseModel):
    month: str
    kwh: int
    bill_inr: int
    is_estimate: bool


class ConsumptionCalculationResult(BaseModel):
    monthly_kwh: int
    average_monthly_bill_inr: int
    effective_tariff_inr_per_kwh: float
    annual_kwh: int
    is_estimated: bool
    consumption_status_label: str
    status_note: str
    consumer_type: ConsumerType
    seasonal_variation: SeasonalVariation
    appliance_breakdown: List[ApplianceContribution]
    monthly_chart: List[MonthlyConsumptionPoint]


class ConsumptionCalculateRequest(BaseModel):
    assessment_id: Optional[str] = None
    consumption: ConsumptionInput
    persist: bool = False


class ConsumptionCalculateResponse(BaseModel):
    storage_mode: Literal["supabase", "local_fallback"]
    calculation: ConsumptionCalculationResult
    resolved_monthly_units_kwh: int
    resolved_monthly_bill_inr: int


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
    city: str = ""
    latitude: float = 0.0
    longitude: float = 0.0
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
    kind: Literal["panel", "walkway", "reserved", "obstacle", "shadow"]


class RooftopLayoutPreview(BaseModel):
    terrace_length_m: float
    terrace_width_m: float
    walkway_setback_m: float
    orientation_label: str
    reserved_zones: List[LayoutBox]
    obstacle_zones: List[LayoutBox] = Field(default_factory=list)
    shadow_zones: List[LayoutBox] = Field(default_factory=list)
    panels: List[LayoutBox]


class RooftopCalculationResult(BaseModel):
    total_terrace_area_m2: float
    total_terrace_area_sqft: float
    usable_area_m2: float
    usable_area_sqft: float
    usable_area_source: Literal["deducted", "manual"]
    manual_area_clamped: bool
    deduction_breakdown: DeductionBreakdown
    selected_panel_name: str = "550 Wp Mono-PERC Half-Cut"
    panel_area_m2: float
    panel_wattage_w: int
    max_panels: int
    theoretical_capacity_kw: float
    occupied_panel_area_m2: float
    occupied_with_spacing_m2: float
    usable_area_utilization_pct: float
    sunlight_level: SunlightLevel = "mostly_sunny"
    sunlight_note: str = ""
    assumptions: List[str] = Field(default_factory=list)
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


class SystemConfigurationOption(BaseModel):
    tier_label: str
    panel_count: int
    panel_wattage_w: int
    installed_kw: float
    occupied_area_m2: float
    monthly_generation_kwh: int
    annual_generation_kwh: int
    consumption_covered_pct: int
    raw_coverage_pct: int
    exceeds_sanctioned_load: bool = False
    is_recommended: bool = False
    role: Optional[Literal["small", "recommended", "larger"]] = None


class MonthlyGenerationPoint(BaseModel):
    month: str
    solar_kwh: int
    usage_kwh: int


class RecommendationCalculationResult(BaseModel):
    solar_resource_available: bool
    solar_resource_source: Literal["pvgis", "latitude_fallback"]
    solar_resource_warning: Optional[str] = None
    system_loss_pct: float = 14.0
    effective_specific_yield_kwh_per_kwp: float
    recommended_tilt_deg: float
    recommended_orientation: str
    monthly_consumption_kwh: int
    annual_consumption_kwh: int
    consumption_is_estimated: bool
    max_feasible_kw: float
    max_feasible_panels: int
    usable_area_m2: float
    small_option: Optional[SystemConfigurationOption] = None
    recommended_option: SystemConfigurationOption
    larger_option: Optional[SystemConfigurationOption] = None
    all_feasible_options: List[SystemConfigurationOption]
    explanation: str
    factors_summary: List[str]
    monthly_generation_vs_usage: List[MonthlyGenerationPoint]
    layout_preview: RooftopLayoutPreview
    structural_disclaimer: str
    design_disclaimer: str


class RecommendationCalculateRequest(BaseModel):
    assessment_id: Optional[str] = None
    location: LocationInput
    rooftop: RooftopInput
    consumption: ConsumptionInput


class FinancialCostItem(BaseModel):
    label: str
    amount_inr: int
    share_pct: int


class SubsidyDetails(BaseModel):
    eligible: bool
    consumer_category: Literal["residential", "commercial"]
    central_subsidy_inr: int
    state_subsidy_inr: int
    state_assistance_available: bool
    state_assistance_note: str
    total_eligible_subsidy_inr: int
    eligibility_conditions: List[str]
    application_steps: List[str]
    official_portal_url: str


class FinancialTierComparison(BaseModel):
    tier_kw: float
    tier_label: str
    installed_kw: float
    panel_count: int
    gross_cost_inr: int
    subsidy_inr: int
    final_cost_inr: int
    monthly_savings_inr: int
    annual_savings_inr: int
    payback_years: Optional[float] = None


class FinancialCalculationResult(BaseModel):
    recommended_kw: float
    recommended_panels: int
    using_custom_quote: bool
    cost_per_kw_inr: int
    total_installation_cost_inr: int
    cost_breakdown: List[FinancialCostItem]
    subsidy: SubsidyDetails
    final_payable_amount_inr: int
    monthly_bill_without_solar_inr: int
    estimated_monthly_bill_after_solar_inr: int
    estimated_monthly_savings_inr: int
    estimated_annual_savings_inr: int
    payback_years: Optional[float] = None
    payback_label: str
    tariff_per_kwh_inr: float
    tariff_is_estimated: bool
    tier_comparisons: List[FinancialTierComparison]
    how_calculated: List[str]
    disclaimer: str


class FinancialCalculateRequest(BaseModel):
    location: LocationInput
    rooftop: RooftopInput
    consumption: ConsumptionInput
    installer_quote_inr: Optional[int] = Field(default=None, ge=10000, le=50000000)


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
