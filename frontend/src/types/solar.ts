export type PropertyType = 'household' | 'small_business'
export type RoofStyle = 'flat' | 'sloped'
export type RoofMaterial = 'rcc_flat' | 'metal_sheet' | 'sloped_tile' | 'elevated_pergola'
export type ShadingLevel = 'unshaded' | 'partial_morning' | 'partial_afternoon' | 'heavy_tree_cover'
export type ConnectionPhase = 'single_phase' | 'three_phase'
export type OrientationChoice = 'Auto' | 'South' | 'South-East' | 'South-West' | 'East' | 'West'

export interface LocationInput {
  city: string
  state: string
  pincode: string
  address_label: string
  latitude: number
  longitude: number
  discom: string
}

export interface RooftopInput {
  property_type: PropertyType
  roof_style: RoofStyle
  roof_type: RoofMaterial
  terrace_length_m: number
  terrace_width_m: number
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

export interface ConsumptionInput {
  monthly_bill_inr: number
  monthly_units_kwh: number
  tariff_per_kwh_inr: number
  sanctioned_load_kw: number
  connection_phase: ConnectionPhase
  daytime_usage_share_pct: number
  backup_required: boolean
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
  kind: 'panel' | 'walkway' | 'reserved'
}

export interface RooftopLayoutPreview {
  terrace_length_m: number
  terrace_width_m: number
  walkway_setback_m: number
  orientation_label: string
  reserved_zones: LayoutBox[]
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
  panel_area_m2: number
  panel_wattage_w: number
  max_panels: number
  theoretical_capacity_kw: number
  occupied_panel_area_m2: number
  occupied_with_spacing_m2: number
  usable_area_utilization_pct: number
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
