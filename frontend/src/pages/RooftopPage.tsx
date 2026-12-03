import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Buildings,
  Compass,
  HouseLine,
  Info,
  WarningCircle,
} from '@phosphor-icons/react'
import { AppShell } from '../components/layout/AppShell'
import { RooftopLayoutPreview } from '../components/rooftop/RooftopLayoutPreview'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FormField, SelectInput, TextInput } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { useAssessment } from '../context/useAssessment'
import type { OrientationChoice, RoofMaterial, RoofStyle } from '../types/solar'

const PANEL_WATTAGE_PRESETS = [450, 540, 550, 580, 600]

const ORIENTATION_OPTIONS: Array<{ value: OrientationChoice; label: string }> = [
  { value: 'Auto', label: 'Auto (South reference for Mysuru / India)' },
  { value: 'South', label: 'South (True South baseline)' },
  { value: 'South-East', label: 'South-East' },
  { value: 'South-West', label: 'South-West' },
  { value: 'East', label: 'East' },
  { value: 'West', label: 'West' },
]

export function RooftopPage() {
  const navigate = useNavigate()
  const {
    location,
    rooftop,
    setRooftop,
    rooftopCalculation,
    storageMode,
    calculatingRooftop,
    recalculateRooftop,
  } = useAssessment()

  const [saving, setSaving] = useState(false)

  const handleRoofStyleChange = (style: RoofStyle) => {
    setRooftop({
      ...rooftop,
      roof_style: style,
      roof_type: style === 'flat' ? 'rcc_flat' : 'sloped_tile',
    })
  }

  const handleSaveAndContinue = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    await recalculateRooftop(true)
    setSaving(false)
    navigate('/assess/consumption')
  }

  const calc = rooftopCalculation

  return (
    <AppShell currentStep={2}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
            Rooftop dimensions & solar capacity
          </h1>
          <p className="mt-1 text-sm text-[#43564B]">
            Connected to {location.city}, {location.state} ({location.latitude.toFixed(2)}° N). Enter terrace dimensions, usable-area deductions, and panel specs.
          </p>
        </div>
        {storageMode ? (
          <span className="text-xs font-mono-num text-[#5F7166]">
            Saved via {storageMode === 'supabase' ? 'Supabase' : 'local fallback'}
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSaveAndContinue} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Inputs Column */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="space-y-5">
            {/* Property Category */}
            <div>
              <span className="block text-sm font-medium text-[#111C16] mb-2">
                Property category
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRooftop({ ...rooftop, property_type: 'household' })}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    rooftop.property_type === 'household'
                      ? 'border-[#0F3D26] bg-[#E8F5EC]'
                      : 'border-[#111C16]/12 bg-white hover:bg-[#F6FAF7]'
                  }`}
                >
                  <HouseLine size={18} weight="regular" className="text-[#0F3D26] shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#111C16]">Household</div>
                    <div className="text-xs text-[#5F7166]">Residential terrace</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRooftop({ ...rooftop, property_type: 'small_business' })}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    rooftop.property_type === 'small_business'
                      ? 'border-[#0F3D26] bg-[#E8F5EC]'
                      : 'border-[#111C16]/12 bg-white hover:bg-[#F6FAF7]'
                  }`}
                >
                  <Buildings size={18} weight="regular" className="text-[#0F3D26] shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#111C16]">Small business</div>
                    <div className="text-xs text-[#5F7166]">Shop, clinic, or shed</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Roof Type: Flat vs Sloped */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-medium text-[#111C16] mb-2">
                  Roof type
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRoofStyleChange('flat')}
                    className={`h-10 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                      rooftop.roof_style === 'flat'
                        ? 'border-[#0F3D26] bg-[#0F3D26] text-white'
                        : 'border-[#111C16]/15 bg-white text-[#43564B] hover:bg-[#E8F5EC]'
                    }`}
                  >
                    Flat
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoofStyleChange('sloped')}
                    className={`h-10 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                      rooftop.roof_style === 'sloped'
                        ? 'border-[#0F3D26] bg-[#0F3D26] text-white'
                        : 'border-[#111C16]/15 bg-white text-[#43564B] hover:bg-[#E8F5EC]'
                    }`}
                  >
                    Sloped
                  </button>
                </div>
              </div>

              <FormField label="Roof surface material" htmlFor="roof-material">
                <SelectInput
                  id="roof-material"
                  value={rooftop.roof_type}
                  onChange={(e) =>
                    setRooftop({ ...rooftop, roof_type: e.target.value as RoofMaterial })
                  }
                >
                  <option value="rcc_flat">RCC flat concrete terrace</option>
                  <option value="metal_sheet">Metal / GI sheet roof</option>
                  <option value="sloped_tile">Sloped clay / Mangalore tile</option>
                  <option value="elevated_pergola">Elevated pergola structure</option>
                </SelectInput>
              </FormField>
            </div>

            {/* Terrace Length & Width (metres) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Terrace length (m)"
                htmlFor="terrace-length"
                helperText="Longest clear edge in metres."
              >
                <TextInput
                  id="terrace-length"
                  type="number"
                  step="0.1"
                  min={2}
                  max={200}
                  className="font-mono-num"
                  value={rooftop.terrace_length_m}
                  onChange={(e) =>
                    setRooftop({
                      ...rooftop,
                      terrace_length_m: Math.max(2, Number(e.target.value) || 2),
                    })
                  }
                  required
                />
              </FormField>

              <FormField
                label="Terrace width (m)"
                htmlFor="terrace-width"
                helperText="Perpendicular width in metres."
              >
                <TextInput
                  id="terrace-width"
                  type="number"
                  step="0.1"
                  min={2}
                  max={200}
                  className="font-mono-num"
                  value={rooftop.terrace_width_m}
                  onChange={(e) =>
                    setRooftop({
                      ...rooftop,
                      terrace_width_m: Math.max(2, Number(e.target.value) || 2),
                    })
                  }
                  required
                />
              </FormField>
            </div>

            {/* Editable Usable Area Deductions + Optional Manual Usable Area */}
            <div className="rounded-xl border border-[#111C16]/10 bg-[#F6FAF7] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#111C16]">
                  Usable area deductions (editable)
                </span>
                <span className="text-xs font-mono-num text-[#0F3D26]">
                  Total deducted:{' '}
                  {(
                    rooftop.walkway_deduction_pct +
                    rooftop.maintenance_deduction_pct +
                    rooftop.inaccessible_deduction_pct
                  ).toFixed(0)}
                  %
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <FormField label="Walkways (%)" htmlFor="walkway-pct">
                  <TextInput
                    id="walkway-pct"
                    type="number"
                    min={0}
                    max={50}
                    className="font-mono-num"
                    value={rooftop.walkway_deduction_pct}
                    onChange={(e) =>
                      setRooftop({
                        ...rooftop,
                        walkway_deduction_pct: Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                      })
                    }
                  />
                </FormField>

                <FormField label="Maintenance (%)" htmlFor="maintenance-pct">
                  <TextInput
                    id="maintenance-pct"
                    type="number"
                    min={0}
                    max={40}
                    className="font-mono-num"
                    value={rooftop.maintenance_deduction_pct}
                    onChange={(e) =>
                      setRooftop({
                        ...rooftop,
                        maintenance_deduction_pct: Math.max(
                          0,
                          Math.min(40, Number(e.target.value) || 0)
                        ),
                      })
                    }
                  />
                </FormField>

                <FormField label="Inaccessible (%)" htmlFor="inaccessible-pct">
                  <TextInput
                    id="inaccessible-pct"
                    type="number"
                    min={0}
                    max={60}
                    className="font-mono-num"
                    value={rooftop.inaccessible_deduction_pct}
                    onChange={(e) =>
                      setRooftop({
                        ...rooftop,
                        inaccessible_deduction_pct: Math.max(
                          0,
                          Math.min(60, Number(e.target.value) || 0)
                        ),
                      })
                    }
                  />
                </FormField>
              </div>

              <FormField
                label="Optional manual usable roof area (m²)"
                htmlFor="manual-usable-area"
                helperText="Leave blank to compute automatically from deductions above. Capped below 95% of total area."
              >
                <TextInput
                  id="manual-usable-area"
                  type="number"
                  step="0.5"
                  min={1}
                  placeholder="Auto-calculated after deductions"
                  className="font-mono-num"
                  value={rooftop.manual_usable_area_m2 ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value.trim()
                    setRooftop({
                      ...rooftop,
                      manual_usable_area_m2: raw === '' ? null : Number(raw),
                    })
                  }}
                />
              </FormField>
            </div>

            {/* Panel Wattage & Editable Dimensions */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#111C16]">
                  Panel wattage (default 550 W)
                </span>
                <span className="font-mono-num text-xs text-[#5F7166]">
                  {rooftop.panel_wattage_w} Wp selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PANEL_WATTAGE_PRESETS.map((watt) => {
                  const selected = rooftop.panel_wattage_w === watt
                  return (
                    <button
                      key={watt}
                      type="button"
                      onClick={() => setRooftop({ ...rooftop, panel_wattage_w: watt })}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-mono-num font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0F3D26] bg-[#0F3D26] text-white'
                          : 'border-[#111C16]/12 bg-white text-[#43564B] hover:bg-[#E8F5EC]'
                      }`}
                    >
                      {watt} W
                    </button>
                  )
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-1">
                <FormField label="Custom wattage (W)" htmlFor="panel-wattage">
                  <TextInput
                    id="panel-wattage"
                    type="number"
                    min={250}
                    max={800}
                    className="font-mono-num"
                    value={rooftop.panel_wattage_w}
                    onChange={(e) =>
                      setRooftop({
                        ...rooftop,
                        panel_wattage_w: Math.max(250, Number(e.target.value) || 550),
                      })
                    }
                  />
                </FormField>

                <FormField label="Panel length (m)" htmlFor="panel-length">
                  <TextInput
                    id="panel-length"
                    type="number"
                    step="0.001"
                    min={1.0}
                    max={3.5}
                    className="font-mono-num"
                    value={rooftop.panel_length_m}
                    onChange={(e) =>
                      setRooftop({
                        ...rooftop,
                        panel_length_m: Math.max(1.0, Number(e.target.value) || 2.278),
                      })
                    }
                  />
                </FormField>

                <FormField label="Panel width (m)" htmlFor="panel-width">
                  <TextInput
                    id="panel-width"
                    type="number"
                    step="0.001"
                    min={0.7}
                    max={2.0}
                    className="font-mono-num"
                    value={rooftop.panel_width_m}
                    onChange={(e) =>
                      setRooftop({
                        ...rooftop,
                        panel_width_m: Math.max(0.7, Number(e.target.value) || 1.134),
                      })
                    }
                  />
                </FormField>
              </div>
            </div>

            {/* Orientation & Slope */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Preferred panel orientation"
                htmlFor="preferred-orientation"
                helperText="South is the baseline reference for Mysuru."
              >
                <SelectInput
                  id="preferred-orientation"
                  value={rooftop.preferred_orientation}
                  onChange={(e) =>
                    setRooftop({
                      ...rooftop,
                      preferred_orientation: e.target.value as OrientationChoice,
                    })
                  }
                >
                  {ORIENTATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </SelectInput>
              </FormField>

              {rooftop.roof_style === 'sloped' ? (
                <FormField
                  label="Existing roof slope (deg)"
                  htmlFor="roof-slope-deg"
                  helperText="Flush-mounted panels follow roof pitch."
                >
                  <TextInput
                    id="roof-slope-deg"
                    type="number"
                    min={0}
                    max={45}
                    className="font-mono-num"
                    value={rooftop.existing_roof_slope_deg}
                    onChange={(e) =>
                      setRooftop({
                        ...rooftop,
                        existing_roof_slope_deg: Number(e.target.value) || 0,
                      })
                    }
                  />
                </FormField>
              ) : (
                <FormField
                  label="PVGIS optimal tilt (flat roof)"
                  htmlFor="pvgis-tilt-readonly"
                  helperText={`Auto-derived for ${location.city} coordinates.`}
                >
                  <TextInput
                    id="pvgis-tilt-readonly"
                    readOnly
                    className="font-mono-num bg-[#F6FAF7]"
                    value={
                      calc
                        ? `${calc.tilt_recommendation.recommended_tilt_deg}° ${calc.tilt_recommendation.recommended_orientation}`
                        : 'Calculating...'
                    }
                  />
                </FormField>
              )}
            </div>

            <div className="pt-3 border-t border-[#111C16]/10 flex flex-wrap items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => navigate('/assess/location')}>
                <ArrowLeft size={16} weight="regular" />
                Back to location
              </Button>
              <Button type="submit" disabled={saving || calculatingRooftop}>
                {saving ? 'Saving to database...' : 'Save & continue to consumption'}
                <ArrowRight size={16} weight="regular" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Live Output & Layout Visualization Column */}
        <div className="lg:col-span-6 space-y-6">
          {calc ? (
            <>
              {/* Key KPI Strip */}
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  label="Max theoretical capacity"
                  value={`${calc.theoretical_capacity_kw.toFixed(2)} kW`}
                  context={`${calc.max_panels} × ${calc.panel_wattage_w} W panels`}
                  highlight
                />
                <StatCard
                  label="Usable roof area"
                  value={`${calc.usable_area_m2.toFixed(1)} m²`}
                  context={`Out of ${calc.total_terrace_area_m2.toFixed(1)} m² total (${calc.deduction_breakdown.total_deducted_pct}% deducted)`}
                />
              </div>

              {/* Panel Details & Arrangement */}
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#111C16]">
                    Panel details & roof utilization
                  </h2>
                  {calc.manual_area_clamped ? (
                    <span className="text-xs text-[#B45309] font-medium">
                      Manual area capped at 95% of terrace
                    </span>
                  ) : null}
                </div>

                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                  <div className="rounded-lg bg-[#F6FAF7] p-3 border border-[#111C16]/8">
                    <dt className="text-xs text-[#5F7166]">Panel count</dt>
                    <dd className="mt-0.5 font-mono-num font-semibold text-[#111C16]">
                      {calc.max_panels} modules
                    </dd>
                  </div>
                  <div className="rounded-lg bg-[#F6FAF7] p-3 border border-[#111C16]/8">
                    <dt className="text-xs text-[#5F7166]">Individual panel wattage</dt>
                    <dd className="mt-0.5 font-mono-num font-semibold text-[#111C16]">
                      {calc.panel_wattage_w} W ({rooftop.panel_length_m} × {rooftop.panel_width_m} m)
                    </dd>
                  </div>
                  <div className="rounded-lg bg-[#F6FAF7] p-3 border border-[#111C16]/8">
                    <dt className="text-xs text-[#5F7166]">Estimated occupied area</dt>
                    <dd className="mt-0.5 font-mono-num font-semibold text-[#111C16]">
                      {calc.occupied_panel_area_m2.toFixed(1)} m² modules ({calc.usable_area_utilization_pct}% of usable)
                    </dd>
                  </div>
                  <div className="rounded-lg bg-[#F6FAF7] p-3 border border-[#111C16]/8">
                    <dt className="text-xs text-[#5F7166]">Suggested arrangement</dt>
                    <dd className="mt-0.5 font-medium text-[#0F3D26]">
                      {calc.arrangement.summary_label}
                    </dd>
                  </div>
                </dl>

                {/* Area deduction breakdown */}
                <div className="text-xs text-[#43564B] border-t border-[#111C16]/10 pt-3 flex flex-wrap gap-x-5 gap-y-1">
                  <span>Total: {calc.total_terrace_area_m2.toFixed(1)} m²</span>
                  <span>Walkways: -{calc.deduction_breakdown.walkway_m2.toFixed(1)} m²</span>
                  <span>Maintenance: -{calc.deduction_breakdown.maintenance_m2.toFixed(1)} m²</span>
                  <span>Inaccessible: -{calc.deduction_breakdown.inaccessible_m2.toFixed(1)} m²</span>
                </div>
              </Card>

              {/* Rooftop Layout Preview */}
              <Card>
                <RooftopLayoutPreview
                  layout={calc.layout_preview}
                  recommendedPanels={
                    calc.consumption_comparison.has_consumption_data
                      ? calc.consumption_comparison.recommended_panels
                      : undefined
                  }
                />
              </Card>

              {/* Tilt & Orientation + Certified Design Distinction */}
              <Card tint className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <Compass size={18} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[#111C16]">
                      Tilt & orientation recommendation: {calc.tilt_recommendation.recommended_tilt_deg}° {calc.tilt_recommendation.recommended_orientation}
                    </h3>
                    <p className="text-xs text-[#43564B] leading-relaxed">
                      {calc.tilt_recommendation.mysuru_reference_note}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-white/90 border border-[#0F3D26]/15 p-3 flex items-start gap-2 text-xs text-[#43564B]">
                  <Info size={15} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                  <span>{calc.tilt_recommendation.design_disclaimer}</span>
                </div>
              </Card>

              {/* Structural Safety Disclaimer */}
              <div className="rounded-xl border border-[#111C16]/12 bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#43564B]">
                <WarningCircle size={16} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                <span>{calc.structural_disclaimer}</span>
              </div>
            </>
          ) : (
            <Card>
              <div className="py-12 text-center text-sm text-[#5F7166]">
                Calculating rooftop area, module layout, and PVGIS tilt angles...
              </div>
            </Card>
          )}
        </div>
      </form>
    </AppShell>
  )
}
