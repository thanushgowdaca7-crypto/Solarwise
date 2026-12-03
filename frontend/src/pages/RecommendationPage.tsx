import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Compass,
  Info,
  WarningCircle,
} from '@phosphor-icons/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AppShell } from '../components/layout/AppShell'
import { RooftopLayoutPreview } from '../components/rooftop/RooftopLayoutPreview'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { useAssessment } from '../context/useAssessment'
import { formatIndianNumber } from '../utils/format'

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export function RecommendationPage() {
  const navigate = useNavigate()
  const { title, location, rooftop, consumption, rooftopCalculation } = useAssessment()

  const calc = rooftopCalculation

  const monthlyChartData = useMemo(() => {
    if (!calc) return []
    const recKw = calc.consumption_comparison.has_consumption_data
      ? calc.consumption_comparison.recommended_capacity_kw
      : calc.theoretical_capacity_kw
    const monthlyUsage = consumption.monthly_units_kwh

    return MONTH_LABELS.map((month, idx) => {
      const kwhPerKwp = calc.tilt_recommendation.monthly_yield_per_kwp[idx] ?? 120
      return {
        month,
        solar_kwh: Math.round(kwhPerKwp * recKw),
        usage_kwh: monthlyUsage,
      }
    })
  }, [calc, consumption.monthly_units_kwh])

  const activePanels = calc
    ? calc.consumption_comparison.has_consumption_data
      ? calc.consumption_comparison.recommended_panels
      : calc.max_panels
    : 0
  const activeKw = calc
    ? calc.consumption_comparison.has_consumption_data
      ? calc.consumption_comparison.recommended_capacity_kw
      : calc.theoretical_capacity_kw
    : 0

  return (
    <AppShell currentStep={4}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
            Solar capacity recommendation
          </h1>
          <p className="mt-1 text-sm text-[#43564B]">
            {title} · {location.city}, {location.state} ({location.discom}) ·{' '}
            {calc ? `${calc.usable_area_m2.toFixed(1)} m² usable terrace` : `${rooftop.terrace_length_m} × ${rooftop.terrace_width_m} m terrace`}
          </p>
        </div>
        <Button onClick={() => navigate('/assess/financial')}>
          Financial analysis
          <ArrowRight size={16} weight="regular" />
        </Button>
      </div>

      {calc ? (
        <>
          {/* Consumption vs Roof Capacity Banner */}
          <div className="flex items-start sm:items-center gap-2.5 rounded-lg border border-[#0F3D26]/15 bg-[#E8F5EC] px-3.5 py-2.5 text-[13px] text-[#111C16]">
            <Info size={16} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5 sm:mt-0" />
            <span>{calc.consumption_comparison.comparison_summary}</span>
          </div>

          {/* Four compact KPI stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Consumption-matched capacity"
              value={`${activeKw.toFixed(2)} kW`}
              context={`${activePanels} × ${calc.panel_wattage_w} W (${consumption.backup_required ? 'Hybrid' : 'On-Grid'})`}
              highlight
            />
            <StatCard
              label="Max roof theoretical capacity"
              value={`${calc.theoretical_capacity_kw.toFixed(2)} kW`}
              context={`Up to ${calc.max_panels} panels on ${calc.usable_area_m2.toFixed(1)} m² usable`}
            />
            <StatCard
              label="Estimated annual generation"
              value={`${formatIndianNumber(calc.consumption_comparison.estimated_annual_generation_kwh)} kWh`}
              context={
                calc.consumption_comparison.has_consumption_data
                  ? `${calc.consumption_comparison.coverage_pct}% of ${formatIndianNumber(calc.consumption_comparison.annual_consumption_kwh)} kWh/yr demand`
                  : `${calc.tilt_recommendation.specific_yield_kwh_per_kwp.toFixed(0)} kWh/kWp/yr yield`
              }
            />
            <StatCard
              label="Estimated occupied area"
              value={`${calc.occupied_panel_area_m2.toFixed(1)} m²`}
              context={`${calc.arrangement.summary_label}`}
            />
          </div>

          {/* Main Chart (8 cols) + Hardware & Tilt Stack (4 cols) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-8 flex flex-col justify-between">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-[#111C16]">
                  Monthly solar generation vs electricity usage (kWh)
                </h2>
                <p className="text-xs text-[#5F7166]">
                  Based on {activeKw.toFixed(2)} kW array at {calc.tilt_recommendation.recommended_tilt_deg}° {calc.tilt_recommendation.recommended_orientation} ({calc.tilt_recommendation.source === 'pvgis' ? 'PVGIS curve' : 'Latitude model'})
                </p>
              </div>

              <div className="h-[300px] sm:h-[340px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyChartData}
                    margin={{ top: 14, right: 12, left: 0, bottom: 0 }}
                    barGap={4}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4ECE6" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#5F7166', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
                      axisLine={{ stroke: '#D7E2DA' }}
                      tickLine={false}
                    />
                    <YAxis
                      width={48}
                      tick={{ fill: '#5F7166', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(17, 28, 22, 0.12)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                    <Bar
                      dataKey="solar_kwh"
                      name="Estimated solar output (kWh)"
                      fill="#0F3D26"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="usage_kwh"
                      name="Monthly usage target (kWh)"
                      fill="#9DC8AC"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <div className="lg:col-span-4 space-y-6">
              <Card>
                <h2 className="text-base font-semibold text-[#111C16] mb-4">
                  Panel & arrangement details
                </h2>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-3 border-b border-[#111C16]/8 pb-2">
                    <dt className="text-[#5F7166]">Max panel count</dt>
                    <dd className="font-mono-num font-medium text-[#111C16]">
                      {calc.max_panels} ({activePanels} matched)
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[#111C16]/8 pb-2">
                    <dt className="text-[#5F7166]">Module rating</dt>
                    <dd className="font-mono-num font-medium text-[#111C16]">
                      {calc.panel_wattage_w} W ({rooftop.panel_length_m} × {rooftop.panel_width_m} m)
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[#111C16]/8 pb-2">
                    <dt className="text-[#5F7166]">Occupied area</dt>
                    <dd className="font-mono-num font-medium text-[#111C16]">
                      {calc.occupied_panel_area_m2.toFixed(1)} m²
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#5F7166]">Arrangement</dt>
                    <dd className="text-right font-medium text-[#0F3D26]">
                      {calc.arrangement.summary_label}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card tint className="space-y-3">
                <div className="flex items-start gap-2">
                  <Compass size={18} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#111C16]">
                      Tilt & orientation: {calc.tilt_recommendation.recommended_tilt_deg}° {calc.tilt_recommendation.recommended_orientation}
                    </h2>
                    <p className="mt-1 text-xs text-[#43564B] leading-relaxed">
                      {calc.tilt_recommendation.design_disclaimer}
                    </p>
                  </div>
                </div>
                <ul className="space-y-2 pt-2 border-t border-[#0F3D26]/12">
                  <li className="flex items-start gap-2 text-xs text-[#43564B]">
                    <CheckCircle size={15} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                    <span>
                      Sanctioned load: {consumption.sanctioned_load_kw} kW ({consumption.connection_phase === 'single_phase' ? 'Single-phase' : 'Three-phase'})
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-xs text-[#43564B]">
                    <CheckCircle size={15} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                    <span>
                      Usable roof: {calc.usable_area_m2.toFixed(1)} m² of {calc.total_terrace_area_m2.toFixed(1)} m² total terrace
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>

          {/* Rooftop layout preview + structural disclaimer */}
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

          <div className="rounded-xl border border-[#111C16]/12 bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#43564B]">
            <WarningCircle size={16} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
            <span>{calc.structural_disclaimer}</span>
          </div>
        </>
      ) : (
        <Card>
          <div className="py-10 text-center text-sm text-[#5F7166]">
            Loading rooftop dimension and PVGIS capacity analysis...
          </div>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button variant="secondary" onClick={() => navigate('/assess/consumption')}>
          <ArrowLeft size={16} weight="regular" />
          Edit consumption
        </Button>
        <Button onClick={() => navigate('/assess/financial')}>
          Continue to financial analysis
          <ArrowRight size={16} weight="regular" />
        </Button>
      </div>
    </AppShell>
  )
}
