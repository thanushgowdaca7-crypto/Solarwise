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
import { SolarPoweredAppliancesCard } from '../components/recommendation/SolarPoweredAppliancesCard'
import { RooftopLayoutPreview } from '../components/rooftop/RooftopLayoutPreview'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useAssessment } from '../context/useAssessment'
import type { SystemConfigurationOption } from '../types/solar'
import { formatIndianNumber } from '../utils/format'

function SystemComparisonCard({
  title,
  option,
  emptyNote,
  highlighted = false,
}: {
  title: string
  option: SystemConfigurationOption | null
  emptyNote: string
  highlighted?: boolean
}) {
  return (
    <div
      className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${
        highlighted
          ? 'bg-[#0F5A36] border-[#0F5A36] text-white'
          : 'bg-white border-[#122019]/12 text-[#122019]'
      }`}
    >
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold ${
              highlighted ? 'text-[#CDE6D6]' : 'text-[#5F7367]'
            }`}
          >
            {title}
          </span>
          {highlighted ? (
            <span className="rounded-md bg-[#E7F3EB] px-2 py-0.5 text-[11px] font-semibold text-[#0F5A36]">
              Best fit
            </span>
          ) : null}
        </div>

        {option ? (
          <div className="pt-1">
            <div className="text-2xl font-semibold tabular-nums tracking-tight">
              {option.installed_kw.toFixed(2)} kW
            </div>
            <div
              className={`text-xs mt-0.5 ${
                highlighted ? 'text-[#BBE2C8]' : 'text-[#415449]'
              }`}
            >
              {option.panel_count} panels × {option.panel_wattage_w} W ({option.tier_label} tier)
            </div>
          </div>
        ) : (
          <p className="pt-2 text-xs text-[#5F7367] leading-relaxed">{emptyNote}</p>
        )}
      </div>

      {option ? (
        <dl
          className={`space-y-2 pt-3 border-t text-xs ${
            highlighted ? 'border-white/15' : 'border-[#122019]/10'
          }`}
        >
          <div className="flex justify-between gap-2">
            <dt className={highlighted ? 'text-[#CDE6D6]' : 'text-[#5F7367]'}>
              Est. monthly generation
            </dt>
            <dd className="font-mono-num font-medium">
              {formatIndianNumber(option.monthly_generation_kwh)} kWh
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className={highlighted ? 'text-[#CDE6D6]' : 'text-[#5F7367]'}>
              Est. annual generation
            </dt>
            <dd className="font-mono-num font-medium">
              {formatIndianNumber(option.annual_generation_kwh)} kWh
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className={highlighted ? 'text-[#CDE6D6]' : 'text-[#5F7367]'}>
              Consumption covered
            </dt>
            <dd className="font-mono-num font-semibold">
              {option.consumption_covered_pct}%
            </dd>
          </div>
        </dl>
      ) : null}
    </div>
  )
}

export function RecommendationPage() {
  const navigate = useNavigate()
  const { title, location, recommendationResult } = useAssessment()

  const rec = recommendationResult

  return (
    <AppShell currentStep={4}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#122019]">
            Solar system recommendation
          </h1>
          <p className="mt-1 text-sm text-[#415449]">
            {title} · {location.city}, {location.state} ({location.discom}) · Tailored to your roof space and electricity usage
          </p>
        </div>
        <Button onClick={() => navigate('/assess/financial')}>
          Financial analysis
          <ArrowRight size={16} weight="regular" />
        </Button>
      </div>

      {rec ? (
        <>
          {/* Honest Solar Resource Warning if PVGIS was unavailable */}
          {rec.solar_resource_warning ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#D97706]/30 bg-[#FEF3C7]/60 px-4 py-3 text-xs text-[#122019]">
              <WarningCircle size={16} weight="regular" className="text-[#B45309] shrink-0 mt-0.5" />
              <span>{rec.solar_resource_warning}</span>
            </div>
          ) : null}

          {/* Plain-language recommendation explanation */}
          <Card tint className="space-y-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle size={20} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#122019]">
                  Why we recommend {rec.recommended_option.installed_kw.toFixed(2)} kW ({rec.recommended_option.panel_count} panels)
                </h2>
                <p className="text-sm text-[#122019] leading-relaxed">
                  {rec.explanation}
                </p>
              </div>
            </div>

            <ul className="grid grid-cols-1 gap-2 pt-2 border-t border-[#0F5A36]/12 sm:grid-cols-2 text-xs text-[#415449]">
              {rec.factors_summary.map((factor) => (
                <li key={factor} className="flex items-start gap-1.5">
                  <Info size={14} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Three Comparison Cards: Small, Recommended, Larger */}
          <section aria-labelledby="three-cards-heading" className="space-y-3">
            <h2 id="three-cards-heading" className="text-lg font-semibold text-[#122019]">
              Compare system options
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <SystemComparisonCard
                title="Small system"
                option={rec.small_option}
                emptyNote="Your recommended option is already the smallest feasible system size for your roof."
              />
              <SystemComparisonCard
                title="Recommended system"
                option={rec.recommended_option}
                emptyNote=""
                highlighted
              />
              <SystemComparisonCard
                title="Larger system"
                option={rec.larger_option}
                emptyNote="Your recommended option already uses the maximum capacity that fits on your terrace."
              />
            </div>
          </section>

          {/* Unique Feature: Light Electrical Appliances Solely Powered by Solar */}
          <SolarPoweredAppliancesCard
            installedKw={rec.recommended_option.installed_kw}
            annualGenerationKwh={rec.recommended_option.annual_generation_kwh}
            monthlyGenerationKwh={rec.recommended_option.monthly_generation_kwh}
          />

          {/* Monthly Chart (7 cols) + All Feasible Configurations Table (5 cols) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7 flex flex-col justify-between">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-[#122019]">
                  Monthly solar generation vs electricity usage (kWh)
                </h2>
                <p className="text-xs text-[#5F7367]">
                  {rec.recommended_option.installed_kw.toFixed(2)} kW recommended system at {rec.recommended_tilt_deg}° {rec.recommended_orientation} ({rec.solar_resource_source === 'pvgis' ? 'PVGIS satellite data' : 'Estimated resource'}, {rec.system_loss_pct}% system losses included)
                </p>
              </div>

              <div className="h-[300px] sm:h-[340px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rec.monthly_generation_vs_usage}
                    margin={{ top: 14, right: 12, left: 0, bottom: 0 }}
                    barGap={4}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4ECE6" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#5F7367', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
                      axisLine={{ stroke: '#D7E2DA' }}
                      tickLine={false}
                    />
                    <YAxis
                      width={48}
                      tick={{ fill: '#5F7367', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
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
                      name="Solar generation (kWh)"
                      fill="#0F5A36"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="usage_kwh"
                      name="Your usage (kWh)"
                      fill="#9CD3B2"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="lg:col-span-5" padding="none">
              <div className="p-5 border-b border-[#122019]/10">
                <h2 className="text-base font-semibold text-[#122019]">
                  All feasible sizes for your roof
                </h2>
                <p className="text-xs text-[#5F7367] mt-0.5">
                  Subject to your {rec.max_feasible_kw.toFixed(2)} kW ({rec.max_feasible_panels} panels) roof limit
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#122019]/10 bg-[#FBF7EE] text-[#5F7367]">
                      <th className="py-2.5 px-4 font-medium">Size</th>
                      <th className="py-2.5 px-3 text-right font-medium">Panels</th>
                      <th className="py-2.5 px-3 text-right font-medium">kWh / yr</th>
                      <th className="py-2.5 px-4 text-right font-medium">Covered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#122019]/8">
                    {rec.all_feasible_options.map((opt) => (
                      <tr
                        key={opt.panel_count}
                        className={opt.is_recommended ? 'bg-[#E7F3EB]/75 font-semibold' : ''}
                      >
                        <td className="py-2.5 px-4 text-[#122019]">
                          <span className="font-mono-num">{opt.installed_kw.toFixed(2)} kW</span>
                          {opt.is_recommended ? (
                            <span className="ml-1.5 text-[10px] text-[#0F5A36]">(Recommended)</span>
                          ) : null}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[#415449]">
                          {opt.panel_count}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[#415449]">
                          {formatIndianNumber(opt.annual_generation_kwh)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-num text-[#0F5A36]">
                          {opt.consumption_covered_pct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Rooftop Layout Preview */}
          <Card>
            <RooftopLayoutPreview
              layout={rec.layout_preview}
              recommendedPanels={rec.recommended_option.panel_count}
            />
          </Card>

          {/* Disclaimers */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-[#122019]/12 bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#415449]">
              <Compass size={16} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
              <span>{rec.design_disclaimer}</span>
            </div>
            <div className="rounded-xl border border-[#122019]/12 bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#415449]">
              <WarningCircle size={16} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
              <span>{rec.structural_disclaimer}</span>
            </div>
          </div>
        </>
      ) : (
        <Card>
          <div className="py-12 text-center text-sm text-[#5F7367]">
            Running Solar Recommendation Engine for {location.city}...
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
