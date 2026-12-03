import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Buildings,
  Check,
  Compass,
  HouseLine,
  Info,
  Sun,
  WarningCircle,
} from '@phosphor-icons/react'
import { AppShell } from '../components/layout/AppShell'
import { RooftopLayoutPreview } from '../components/rooftop/RooftopLayoutPreview'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FormField, SelectInput, TextInput } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { useAssessment } from '../context/useAssessment'
import type {
  ObstacleDetail,
  ObstacleKind,
  ObstaclePosition,
  RoofStyle,
  SunlightLevel,
} from '../types/solar'

const OBSTACLE_CATALOG: Array<{
  kind: ObstacleKind
  label: string
  defaultHeight: number
  defaultDistance: number
  defaultPosition: ObstaclePosition
}> = [
  {
    kind: 'water_tank',
    label: 'Water tank',
    defaultHeight: 1.8,
    defaultDistance: 0.5,
    defaultPosition: 'North',
  },
  {
    kind: 'nearby_building',
    label: 'Nearby building',
    defaultHeight: 5.0,
    defaultDistance: 3.0,
    defaultPosition: 'South',
  },
  {
    kind: 'trees',
    label: 'Trees',
    defaultHeight: 4.5,
    defaultDistance: 2.5,
    defaultPosition: 'East',
  },
  {
    kind: 'staircase_room',
    label: 'Staircase room',
    defaultHeight: 2.8,
    defaultDistance: 0.5,
    defaultPosition: 'North',
  },
]

const POSITIONS: ObstaclePosition[] = ['North', 'South', 'East', 'West', 'Center']

const SUNLIGHT_OPTIONS: Array<{
  value: SunlightLevel
  label: string
  hint: string
}> = [
  {
    value: 'mostly_sunny',
    label: 'Mostly sunny',
    hint: 'Direct sunlight across most of the day (9 AM – 4 PM)',
  },
  {
    value: 'partially_shaded',
    label: 'Partially shaded',
    hint: 'Some shadows during morning or late afternoon',
  },
  {
    value: 'mostly_shaded',
    label: 'Mostly shaded',
    hint: 'Frequent shade from nearby structures or trees',
  },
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

  const handleToggleNoObstacles = () => {
    setRooftop({
      ...rooftop,
      no_obstacles: true,
      obstacle_details: [],
    })
  }

  const handleToggleObstacle = (preset: (typeof OBSTACLE_CATALOG)[number]) => {
    const exists = rooftop.obstacle_details.some((o) => o.kind === preset.kind)
    const updated: ObstacleDetail[] = exists
      ? rooftop.obstacle_details.filter((o) => o.kind !== preset.kind)
      : [
          ...rooftop.obstacle_details,
          {
            kind: preset.kind,
            height_m: preset.defaultHeight,
            distance_m: preset.defaultDistance,
            position: preset.defaultPosition,
          },
        ]

    setRooftop({
      ...rooftop,
      no_obstacles: false,
      obstacle_details: updated,
    })
  }

  const updateObstacleDetail = (
    kind: ObstacleKind,
    patch: Partial<ObstacleDetail>
  ) => {
    setRooftop({
      ...rooftop,
      obstacle_details: rooftop.obstacle_details.map((item) =>
        item.kind === kind ? { ...item, ...patch } : item
      ),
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
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#122019]">
            Tell us about your rooftop
          </h1>
          <p className="mt-1 text-sm text-[#415449]">
            Location: {location.city}, {location.state} ({location.latitude.toFixed(4)}° N, {location.longitude.toFixed(4)}° E). Enter your terrace dimensions and obstacles — SolarWise handles the technical sizing.
          </p>
        </div>
        {storageMode ? (
          <span className="text-xs font-mono-num text-[#5F7367]">
            Saved via {storageMode === 'supabase' ? 'Supabase' : 'local storage'}
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSaveAndContinue} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Beginner-Friendly Inputs Column */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="space-y-6">
            {/* Property Category */}
            <div>
              <span className="block text-sm font-medium text-[#122019] mb-2">
                Building type
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRooftop({ ...rooftop, property_type: 'household' })}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    rooftop.property_type === 'household'
                      ? 'border-[#0F5A36] bg-[#E7F3EB]'
                      : 'border-[#122019]/12 bg-white hover:bg-[#FBF7EE]'
                  }`}
                >
                  <HouseLine size={18} weight="regular" className="text-[#0F5A36] shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#122019]">Home</div>
                    <div className="text-xs text-[#5F7367]">Independent house or duplex</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRooftop({ ...rooftop, property_type: 'small_business' })}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    rooftop.property_type === 'small_business'
                      ? 'border-[#0F5A36] bg-[#E7F3EB]'
                      : 'border-[#122019]/12 bg-white hover:bg-[#FBF7EE]'
                  }`}
                >
                  <Buildings size={18} weight="regular" className="text-[#0F5A36] shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#122019]">Small business</div>
                    <div className="text-xs text-[#5F7367]">Shop, clinic, or office</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Terrace Dimensions */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Terrace length (metres)"
                htmlFor="terrace-length"
                helperText="Approximate length from one edge to the other."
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
                label="Terrace width (metres)"
                htmlFor="terrace-width"
                helperText="Approximate width across the terrace."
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

            {/* Roof Type: Flat vs Sloped */}
            <div>
              <span className="block text-sm font-medium text-[#122019] mb-2">
                Roof type
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoofStyleChange('flat')}
                  className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    rooftop.roof_style === 'flat'
                      ? 'border-[#0F5A36] bg-[#E7F3EB]'
                      : 'border-[#122019]/12 bg-white hover:bg-[#FBF7EE]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#122019]">Flat roof</div>
                  <div className="text-xs text-[#5F7367]">Open concrete terrace</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoofStyleChange('sloped')}
                  className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    rooftop.roof_style === 'sloped'
                      ? 'border-[#0F5A36] bg-[#E7F3EB]'
                      : 'border-[#122019]/12 bg-white hover:bg-[#FBF7EE]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#122019]">Sloped roof</div>
                  <div className="text-xs text-[#5F7367]">Tilted tile or metal sheet</div>
                </button>
              </div>
            </div>

            {/* Simple Obstacle Section */}
            <div className="space-y-3">
              <div>
                <span className="block text-sm font-medium text-[#122019]">
                  Are there any obstacles on or near your roof?
                </span>
                <p className="text-xs text-[#5F7367] mt-0.5">
                  Select any items that block space or cast shadows on your terrace.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {OBSTACLE_CATALOG.map((preset) => {
                  const selected =
                    !rooftop.no_obstacles &&
                    rooftop.obstacle_details.some((o) => o.kind === preset.kind)
                  return (
                    <button
                      key={preset.kind}
                      type="button"
                      onClick={() => handleToggleObstacle(preset)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0F5A36] bg-[#0F5A36] text-white'
                          : 'border-[#122019]/15 bg-white text-[#415449] hover:bg-[#E7F3EB]'
                      }`}
                    >
                      {selected ? <Check size={12} weight="bold" /> : null}
                      {preset.label}
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={handleToggleNoObstacles}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    rooftop.no_obstacles
                      ? 'border-[#0F5A36] bg-[#0F5A36] text-white'
                      : 'border-[#122019]/15 bg-white text-[#415449] hover:bg-[#E7F3EB]'
                  }`}
                >
                  {rooftop.no_obstacles ? <Check size={12} weight="bold" /> : null}
                  No obstacles
                </button>
              </div>

              {!rooftop.no_obstacles && rooftop.obstacle_details.length > 0 ? (
                <div className="space-y-3 pt-1">
                  {rooftop.obstacle_details.map((obs) => {
                    const meta = OBSTACLE_CATALOG.find((c) => c.kind === obs.kind)
                    return (
                      <div
                        key={obs.kind}
                        className="rounded-xl border border-[#122019]/10 bg-[#FBF7EE] p-3.5 space-y-3"
                      >
                        <div className="text-xs font-semibold text-[#122019]">
                          {meta?.label ?? obs.kind} — approximate details
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <label className="flex flex-col gap-1">
                            <span className="text-[11px] font-medium text-[#415449]">
                              Height (m)
                            </span>
                            <TextInput
                              type="number"
                              step="0.5"
                              min={0.5}
                              max={30}
                              className="h-9 font-mono-num text-xs"
                              value={obs.height_m}
                              onChange={(e) =>
                                updateObstacleDetail(obs.kind, {
                                  height_m: Math.max(0.5, Number(e.target.value) || 0.5),
                                })
                              }
                            />
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className="text-[11px] font-medium text-[#415449]">
                              Distance (m)
                            </span>
                            <TextInput
                              type="number"
                              step="0.5"
                              min={0}
                              max={50}
                              className="h-9 font-mono-num text-xs"
                              value={obs.distance_m}
                              onChange={(e) =>
                                updateObstacleDetail(obs.kind, {
                                  distance_m: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                            />
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className="text-[11px] font-medium text-[#415449]">
                              Position
                            </span>
                            <SelectInput
                              className="h-9 text-xs"
                              value={obs.position}
                              onChange={(e) =>
                                updateObstacleDetail(obs.kind, {
                                  position: e.target.value as ObstaclePosition,
                                })
                              }
                            >
                              {POSITIONS.map((pos) => (
                                <option key={pos} value={pos}>
                                  {pos}
                                </option>
                              ))}
                            </SelectInput>
                          </label>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : null}
            </div>

            {/* Simple Sunlight Observation */}
            <div className="space-y-2.5">
              <div>
                <span className="block text-sm font-medium text-[#122019]">
                  How sunny is your rooftop during the day?
                </span>
                <p className="text-xs text-[#5F7367] mt-0.5">
                  Your observation helps adjust the estimate, though an on-site check is still needed for exact shadow mapping.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {SUNLIGHT_OPTIONS.map((opt) => {
                  const selected = rooftop.sunlight_level === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setRooftop({ ...rooftop, sunlight_level: opt.value })
                      }
                      className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0F5A36] bg-[#E7F3EB]'
                          : 'border-[#122019]/12 bg-white hover:bg-[#FBF7EE]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#122019]">
                        <Sun size={14} weight="regular" className="text-[#0F5A36] shrink-0" />
                        {opt.label}
                      </div>
                      <p className="mt-1 text-[11px] text-[#5F7367] leading-snug">
                        {opt.hint}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#122019]/10 flex flex-wrap items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => navigate('/assess/location')}>
                <ArrowLeft size={16} weight="regular" />
                Back to location
              </Button>
              <Button type="submit" disabled={saving || calculatingRooftop}>
                {saving ? 'Saving...' : 'Save & continue to usage'}
                <ArrowRight size={16} weight="regular" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Live Output & Simplified Layout Preview Column */}
        <div className="lg:col-span-6 space-y-6">
          {calc ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  label="Max feasible solar capacity"
                  value={`${calc.theoretical_capacity_kw.toFixed(2)} kW`}
                  context={`${calc.max_panels} panels (${calc.panel_wattage_w} W each)`}
                  highlight
                />
                <StatCard
                  label="Estimated usable area"
                  value={`${calc.usable_area_m2.toFixed(1)} m²`}
                  context={`Out of ${calc.total_terrace_area_m2.toFixed(1)} m² total terrace`}
                />
              </div>

              {/* Simplified Rooftop Layout Preview */}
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

              {/* Location-specific PVGIS Tilt & Orientation */}
              <Card tint className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <Compass size={18} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-[#122019]">
                      Recommended tilt & orientation: {calc.tilt_recommendation.recommended_tilt_deg}° {calc.tilt_recommendation.recommended_orientation}
                    </h2>
                    <p className="text-xs text-[#415449] leading-relaxed">
                      {calc.tilt_recommendation.mysuru_reference_note}
                    </p>
                  </div>
                </div>
                <div className="rounded-lg bg-white/90 border border-[#0F5A36]/15 p-3 flex items-start gap-2 text-xs text-[#415449]">
                  <Info size={15} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
                  <span>{calc.tilt_recommendation.design_disclaimer}</span>
                </div>
              </Card>

              {/* Transparent Calculation Assumptions */}
              <Card className="space-y-2.5">
                <h2 className="text-sm font-semibold text-[#122019]">
                  How SolarWise estimated this
                </h2>
                <ul className="space-y-1.5 text-xs text-[#415449]">
                  {calc.assumptions?.map((line) => (
                    <li key={line}>• {line}</li>
                  ))}
                  {calc.sunlight_note ? <li>• {calc.sunlight_note}</li> : null}
                </ul>
              </Card>

              {/* Structural Safety Disclaimer */}
              <div className="rounded-xl border border-[#122019]/12 bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#415449]">
                <WarningCircle size={16} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
                <span>{calc.structural_disclaimer}</span>
              </div>
            </>
          ) : (
            <Card>
              <div className="py-12 text-center text-sm text-[#5F7367]">
                Calculating rooftop capacity and PVGIS tilt for {location.city}...
              </div>
            </Card>
          )}
        </div>
      </form>
    </AppShell>
  )
}
