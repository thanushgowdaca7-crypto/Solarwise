export type PropertyType = 'household' | 'small_business'
export type RoofStyle = 'flat' | 'sloped'
export type RoofMaterial = 'rcc_flat' | 'metal_sheet' | 'sloped_tile' | 'elevated_pergola'
export type ShadingLevel = 'unshaded' | 'partial_morning' | 'partial_afternoon' | 'heavy_tree_cover'
export type SunlightLevel = 'mostly_sunny' | 'partially_shaded' | 'mostly_shaded'
export type ObstacleKind = 'water_tank' | 'nearby_building' | 'trees' | 'staircase_room'
export type ObstaclePosition = 'North' | 'South' | 'East' | 'West' | 'Center'
export type ConnectionPhase = 'single_phase' | 'three_phase'
export type OrientationChoice = 'Auto' | 'South' | 'South-East' | 'South-West' | 'East' | 'West'
export type ConsumerType = 'residential' | 'commercial'
export type ConsumptionInputMode = 'bill' | 'appliances'
export type SeasonalVariation = 'steady' | 'summer_peak' | 'monsoon_dip' | 'winter_peak'

export interface LocationInput {
  city: string
  state: string
  pincode: string
  address_label: string
  latitude: number
  longitude: number
  discom: string
}

export interface ObstacleDetail {
  kind: ObstacleKind
  height_m: number
  distance_m: number
  position: ObstaclePosition
}

export interface RooftopInput {
  property_type: PropertyType
  roof_style: RoofStyle
  roof_type: RoofMaterial
  terrace_length_m: number
  terrace_width_m: number
  no_obstacles: boolean
  obstacle_details: ObstacleDetail[]
  sunlight_level: SunlightLevel
  manual_usable_area_m2: number | null
  walkway_deduction_pct: number
  maintenance_deduction_pct: number
  inaccessible_deduction_pct: number
  panel_wattage_w: number
  panel_length_m: number
  panel_width_m: number
  preferred_orientation: OrientationChoice
  existing_roof_slope_deg: number
  shading_level: ShadingLevel
  obstructions: string[]
}

export interface MonthlyBillRecord {
  id: string
  month_label: string
  units_kwh: number | null
  bill_inr: number | null
}

export interface ApplianceSelection {
  key: string
  name: string
  selected: boolean
  quantity: number
  daily_hours: number
  wattage_w: number
  hint?: string
}

export interface ConsumptionInput {
  monthly_bill_inr: number
  monthly_units_kwh: number
  tariff_per_kwh_inr: number
  sanctioned_load_kw: number
  connection_phase: ConnectionPhase
  daytime_usage_share_pct: number
  backup_required: boolean
  input_mode: ConsumptionInputMode
  consumer_type: ConsumerType
  bill_knows_units: boolean
  tariff_supplied: boolean
  seasonal_variation: SeasonalVariation
  monthly_records: MonthlyBillRecord[]
  appliances: ApplianceSelection[]
  uploaded_bill_name?: string | null
}

export interface ApplianceContribution {
  key: string
  name: string
  quantity: number
  daily_hours: number
  monthly_kwh: number
  share_pct: number
}

export interface MonthlyConsumptionPoint {
  month: string
  kwh: number
  bill_inr: number
  is_estimate: boolean
}

export interface ConsumptionCalculationResult {
  monthly_kwh: number
  average_monthly_bill_inr: number
  effective_tariff_inr_per_kwh: number
  annual_kwh: number
  is_estimated: boolean
  consumption_status_label: string
  status_note: string
  consumer_type: ConsumerType
  seasonal_variation: SeasonalVariation
  appliance_breakdown: ApplianceContribution[]
  monthly_chart: MonthlyConsumptionPoint[]
}

export interface ConsumptionCalculateResponse {
  storage_mode: 'supabase' | 'local_fallback'
  calculation: ConsumptionCalculationResult
  resolved_monthly_units_kwh: number
  resolved_monthly_bill_inr: number
}

export interface DeductionBreakdown {
  walkway_m2: number
  maintenance_m2: number
  inaccessible_m2: number
  total_deducted_m2: number
  total_deducted_pct: number
}

export interface PanelArrangement {
  rows: number
  cols: number
  module_orientation: 'Portrait' | 'Landscape'
  row_pitch_gap_m: number
  col_gap_m: number
  summary_label: string
}

export interface TiltOrientationRecommendation {
  roof_style: RoofStyle
  city?: string
  latitude?: number
  longitude?: number
  recommended_tilt_deg: number
  recommended_orientation: string
  mysuru_reference_note: string
  pvgis_optimal_tilt_deg: number
  pvgis_optimal_azimuth_deg: number
  specific_yield_kwh_per_kwp: number
  monthly_yield_per_kwp: number[]
  source: 'pvgis' | 'latitude_fallback'
  design_disclaimer: string
}

export interface ConsumptionComparison {
  has_consumption_data: boolean
  monthly_units_kwh: number
  annual_consumption_kwh: number
  consumption_target_kw: number
  sanctioned_load_kw: number
  recommended_capacity_kw: number
  recommended_panels: number
  estimated_annual_generation_kwh: number
  coverage_pct: number
  comparison_status: 'roof_exceeds_demand' | 'roof_matches_demand' | 'roof_constrained'
  comparison_summary: string
}

export interface LayoutBox {
  x_m: number
  y_m: number
  width_m: number
  height_m: number
  label: string
  kind: 'panel' | 'walkway' | 'reserved' | 'obstacle' | 'shadow'
}

export interface RooftopLayoutPreview {
  terrace_length_m: number
  terrace_width_m: number
  walkway_setback_m: number
  orientation_label: string
  reserved_zones: LayoutBox[]
  obstacle_zones?: LayoutBox[]
  shadow_zones?: LayoutBox[]
  panels: LayoutBox[]
}

export interface RooftopCalculationResult {
  total_terrace_area_m2: number
  total_terrace_area_sqft: number
  usable_area_m2: number
  usable_area_sqft: number
  usable_area_source: 'deducted' | 'manual'
  manual_area_clamped: boolean
  deduction_breakdown: DeductionBreakdown
  selected_panel_name?: string
  panel_area_m2: number
  panel_wattage_w: number
  max_panels: number
  theoretical_capacity_kw: number
  occupied_panel_area_m2: number
  occupied_with_spacing_m2: number
  usable_area_utilization_pct: number
  sunlight_level?: SunlightLevel
  sunlight_note?: string
  assumptions?: string[]
  arrangement: PanelArrangement
  tilt_recommendation: TiltOrientationRecommendation
  consumption_comparison: ConsumptionComparison
  layout_preview: RooftopLayoutPreview
  structural_disclaimer: string
}

export interface RooftopCalculateResponse {
  assessment_id: string | null
  storage_mode: 'supabase' | 'local_fallback'
  calculation: RooftopCalculationResult
}

export interface PvgisTiltResponse {
  latitude: number
  longitude: number
  optimal_tilt_deg: number
  optimal_azimuth_deg: number
  specific_yield_kwh_per_kwp: number
  monthly_yield_per_kwp: number[]
  source: 'pvgis' | 'latitude_fallback'
  reference_orientation: string
}

export interface SystemConfigurationOption {
  tier_label: string
  panel_count: number
  panel_wattage_w: number
  installed_kw: number
  occupied_area_m2: number
  monthly_generation_kwh: number
  annual_generation_kwh: number
  consumption_covered_pct: number
  raw_coverage_pct: number
  exceeds_sanctioned_load: boolean
  is_recommended: boolean
  role: 'small' | 'recommended' | 'larger' | null
}

export interface MonthlyGenerationPoint {
  month: string
  solar_kwh: number
  usage_kwh: number
}

export interface RecommendationCalculationResult {
  solar_resource_available: boolean
  solar_resource_source: 'pvgis' | 'latitude_fallback'
  solar_resource_warning: string | null
  system_loss_pct: number
  effective_specific_yield_kwh_per_kwp: number
  recommended_tilt_deg: number
  recommended_orientation: string
  monthly_consumption_kwh: number
  annual_consumption_kwh: number
  consumption_is_estimated: boolean
  max_feasible_kw: number
  max_feasible_panels: number
  usable_area_m2: number
  small_option: SystemConfigurationOption | null
  recommended_option: SystemConfigurationOption
  larger_option: SystemConfigurationOption | null
  all_feasible_options: SystemConfigurationOption[]
  explanation: string
  factors_summary: string[]
  monthly_generation_vs_usage: MonthlyGenerationPoint[]
  layout_preview: RooftopLayoutPreview
  structural_disclaimer: string
  design_disclaimer: string
}

export interface FinancialCostItem {
  label: string
  amount_inr: number
  share_pct: number
}

export interface SubsidyDetails {
  eligible: boolean
  consumer_category: 'residential' | 'commercial'
  central_subsidy_inr: number
  state_subsidy_inr: number
  state_assistance_available: boolean
  state_assistance_note: string
  total_eligible_subsidy_inr: number
  eligibility_conditions: string[]
  application_steps: string[]
  official_portal_url: string
}

export interface FinancialTierComparison {
  tier_kw: number
  tier_label: string
  installed_kw: number
  panel_count: number
  gross_cost_inr: number
  subsidy_inr: number
  final_cost_inr: number
  monthly_savings_inr: number
  annual_savings_inr: number
  payback_years: number | null
}

export interface FinancialCalculationResult {
  recommended_kw: number
  recommended_panels: number
  using_custom_quote: boolean
  cost_per_kw_inr: number
  total_installation_cost_inr: number
  cost_breakdown: FinancialCostItem[]
  subsidy: SubsidyDetails
  final_payable_amount_inr: number
  monthly_bill_without_solar_inr: number
  estimated_monthly_bill_after_solar_inr: number
  estimated_monthly_savings_inr: number
  estimated_annual_savings_inr: number
  payback_years: number | null
  payback_label: string
  tariff_per_kwh_inr: number
  tariff_is_estimated: boolean
  tier_comparisons: FinancialTierComparison[]
  how_calculated: string[]
  disclaimer: string
}

export interface AssessmentSummary {
  id: string
  title: string
  property_type: PropertyType
  city: string
  state: string
  discom: string
  status: 'Draft' | 'Completed'
  updated_at: string
  recommended_kw: number
  estimated_annual_savings_inr: number
  payback_years: number
}

export interface AssessmentDetail {
  id: string
  title: string
  status: 'Draft' | 'Completed'
  updated_at: string
  location: LocationInput
  rooftop: RooftopInput
  rooftop_calculation?: RooftopCalculationResult | null
  consumption: ConsumptionInput
  summary: AssessmentSummary
}

export interface ReferenceCity {
  city: string
  state: string
  pincode: string
  address_label: string
  latitude: number
  longitude: number
  discom: string
  sample_irradiance_band: string
}

export interface RecommendationPayload {
  notice: string
  system_spec: {
    recommended_capacity_kw: number
    system_architecture: string
    panel_count: number
    panel_wattage_wp: number
    panel_technology: string
    inverter_rating_kva: number
    inverter_type: string
    mounting_structure: string
    roof_area_utilized_sqft: number
    estimated_annual_generation_kwh: number
    bill_offset_pct: number
    co2_offset_tonnes_yr: number
  }
  monthly_generation_vs_usage: Array<{
    month: string
    solar_kwh: number
    usage_kwh: number
  }>
  checklist: Array<{
    item: string
    detail: string
    status: string
  }>
}

export interface FinancialPayload {
  notice: string
  summary_cards: {
    gross_system_cost_inr: number
    central_subsidy_inr: number
    net_outlay_inr: number
    monthly_bill_before_inr: number
    monthly_bill_after_inr: number
    annual_savings_inr: number
    payback_years: number
    twenty_five_year_net_savings_inr: number
  }
  cost_breakdown: Array<{
    component: string
    amount_inr: number
    share_pct: number
  }>
  cashflow_25_years: Array<{
    year: string
    cumulative_savings_inr: number
    net_position_inr: number
  }>
  financing_options: Array<{
    name: string
    down_payment_inr: number
    monthly_emi_inr: number
    tenure_months: number
    interest_rate_pct: number
    note: string
  }>
}

export interface BackendHealth {
  status: string
  service: string
  environment: string
  rooftop_calculator_enabled?: boolean
  financial_calculator_enabled?: boolean
  supabase_configured: boolean
  postgres_configured: boolean
  data_mode: string
}
