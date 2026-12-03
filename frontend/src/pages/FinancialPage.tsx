import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowSquareOut,
  Check,
  CheckCircle,
  Info,
  WarningCircle,
} from '@phosphor-icons/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FormField, TextInput } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { useAssessment } from '../context/useAssessment'
import { calculateFinancialAnalysis } from '../services/api'
import type { FinancialCalculationResult } from '../types/solar'
import { formatINR } from '../utils/format'

export function FinancialPage() {
  const navigate = useNavigate()
  const { title, location, rooftop, consumption, syncDraftStep } = useAssessment()

  const [installerQuoteText, setInstallerQuoteText] = useState('')
  const [data, setData] = useState<FinancialCalculationResult | null>(null)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    let active = true
    const parsedQuote = Number(installerQuoteText.trim())
    const quoteValue =
      installerQuoteText.trim() !== '' && Number.isFinite(parsedQuote) && parsedQuote >= 10000
        ? Math.round(parsedQuote)
        : null

    const timer = window.setTimeout(() => {
      calculateFinancialAnalysis({
        location,
        rooftop,
        consumption,
        installer_quote_inr: quoteValue,
      }).then((res) => {
        if (active && res) setData(res)
      })
    }, 180)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [location, rooftop, consumption, installerQuoteText])

  const handleSaveToDashboard = async () => {
    await syncDraftStep('complete')
    setSavedNotice(true)
    setTimeout(() => {
      navigate('/dashboard')
    }, 400)
  }

  const billChartData = data
    ? [
        { label: 'Without solar', amount: data.monthly_bill_without_solar_inr },
        { label: 'With solar', amount: data.estimated_monthly_bill_after_solar_inr },
      ]
    : []

  return (
    <AppShell currentStep={5}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
            Solar installation cost & savings
          </h1>
          <p className="mt-1 text-sm text-[#43564B]">
            {title} · {location.city}, {location.state} · Based on your{' '}
            {data ? `${data.recommended_kw.toFixed(2)} kW` : 'recommended'} system and monthly electricity usage
          </p>
        </div>
        <Button onClick={handleSaveToDashboard}>
          <Check size={16} weight="regular" />
          {savedNotice ? 'Saved' : 'Save to dashboard'}
        </Button>
      </div>

      {data ? (
        <>
          {/* SECTION 1: SOLAR INSTALLATION COST */}
          <section aria-labelledby="cost-heading" className="space-y-4">
            <h2 id="cost-heading" className="text-lg font-semibold text-[#111C16]">
              1. Solar installation cost
            </h2>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-5 space-y-4">
                <div>
                  <span className="text-xs font-medium text-[#5F7166]">
                    Estimated total installation cost ({data.recommended_kw.toFixed(2)} kW · {data.recommended_panels} panels)
                  </span>
                  <div className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-[#111C16]">
                    {formatINR(data.total_installation_cost_inr)}
                  </div>
                  <p className="mt-1 text-xs text-[#43564B]">
                    {data.using_custom_quote
                      ? 'Calculated using your entered installer quotation.'
                      : `Benchmark estimate at ${formatINR(data.cost_per_kw_inr)}/kW before subsidy.`}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#111C16]/10">
                  <FormField
                    label="Optional installer quotation (₹)"
                    htmlFor="installer-quote"
                    helperText="Already got a quote from a local vendor? Enter it here (min ₹10,000) to update your net cost and payback."
                  >
                    <TextInput
                      id="installer-quote"
                      type="number"
                      min={10000}
                      max={50000000}
                      placeholder="Leave blank for benchmark estimate"
                      className="font-mono-num"
                      value={installerQuoteText}
                      onChange={(e) => setInstallerQuoteText(e.target.value)}
                    />
                  </FormField>
                </div>
              </Card>

              <Card className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#111C16]">
                    Simple cost breakdown
                  </h3>
                  <span className="text-xs text-[#5F7166]">Estimated shares</span>
                </div>
                <div className="space-y-3">
                  {data.cost_breakdown.map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-[#111C16] font-medium">{row.label}</span>
                        <span className="font-mono-num text-[#43564B]">
                          {formatINR(row.amount_inr)} ({row.share_pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#E8F5EC] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F3D26]"
                          style={{ width: `${row.share_pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </section>

          {/* SECTION 2: GOVERNMENT SUBSIDY */}
          <section aria-labelledby="subsidy-heading" className="space-y-4">
            <h2 id="subsidy-heading" className="text-lg font-semibold text-[#111C16]">
              2. Government subsidy
            </h2>

            <Card className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#111C16]/10 bg-[#F6FAF7] p-4">
                  <span className="text-xs text-[#5F7166]">Eligibility category</span>
                  <div className="mt-1 text-base font-semibold text-[#111C16] capitalize">
                    {data.subsidy.consumer_category}
                  </div>
                  <p className="mt-1 text-xs text-[#43564B]">
                    {data.subsidy.eligible
                      ? 'Eligible for PM Surya Ghar central subsidy'
                      : 'Not eligible for residential subsidy'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#0F3D26]/20 bg-[#E8F5EC] p-4">
                  <span className="text-xs text-[#43564B]">PM Surya Ghar central subsidy</span>
                  <div className="mt-1 text-2xl font-semibold font-mono-num text-[#0F3D26]">
                    {formatINR(data.subsidy.central_subsidy_inr)}
                  </div>
                  <p className="mt-1 text-xs text-[#43564B]">
                    {data.subsidy.eligible ? 'Capped at ₹78,000 for 3 kW+' : 'Residential meters only'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#111C16]/10 bg-[#F6FAF7] p-4">
                  <span className="text-xs text-[#5F7166]">State-level assistance ({location.state})</span>
                  <div className="mt-1 text-lg font-semibold font-mono-num text-[#111C16]">
                    {data.subsidy.state_assistance_available
                      ? formatINR(data.subsidy.state_subsidy_inr)
                      : 'Information unavailable'}
                  </div>
                  <p className="mt-1 text-xs text-[#43564B] leading-snug">
                    {data.subsidy.state_assistance_note}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 pt-2 border-t border-[#111C16]/10">
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#111C16]">
                    Eligibility conditions
                  </h3>
                  <ul className="space-y-2 text-xs text-[#43564B]">
                    {data.subsidy.eligibility_conditions.map((cond) => (
                      <li key={cond} className="flex items-start gap-2">
                        <CheckCircle size={15} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                        <span>{cond}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#111C16]">
                    How to apply for subsidy
                  </h3>
                  <ol className="space-y-1.5 text-xs text-[#43564B] list-decimal list-inside">
                    {data.subsidy.application_steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <div className="pt-2">
                    <a
                      href={data.subsidy.official_portal_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F3D26]/25 bg-[#E8F5EC] px-3 py-1.5 text-xs font-semibold text-[#0F3D26] hover:bg-[#D6EEDD] transition-colors"
                    >
                      Official PM Surya Ghar portal ({data.subsidy.official_portal_url})
                      <ArrowSquareOut size={14} weight="regular" />
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* SECTION 3: FINAL INSTALLATION COST */}
          <section aria-labelledby="final-cost-heading" className="space-y-4">
            <h2 id="final-cost-heading" className="text-lg font-semibold text-[#111C16]">
              3. Final installation cost
            </h2>

            <Card className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center">
                <div className="rounded-xl border border-[#111C16]/10 bg-[#F6FAF7] p-4">
                  <span className="text-xs text-[#5F7166]">Cost before subsidy</span>
                  <div className="mt-1 text-2xl font-semibold font-mono-num text-[#111C16]">
                    {formatINR(data.total_installation_cost_inr)}
                  </div>
                  <span className="text-xs text-[#5F7166]">Total installation cost</span>
                </div>

                <div className="rounded-xl border border-[#111C16]/10 bg-[#F6FAF7] p-4">
                  <span className="text-xs text-[#5F7166]">Minus estimated subsidy</span>
                  <div className="mt-1 text-2xl font-semibold font-mono-num text-[#0F3D26]">
                    − {formatINR(data.subsidy.total_eligible_subsidy_inr)}
                  </div>
                  <span className="text-xs text-[#5F7166]">
                    {data.subsidy.eligible ? 'Direct bank transfer (DBT)' : 'Not applicable'}
                  </span>
                </div>

                <div className="rounded-xl border border-[#0F3D26] bg-[#0F3D26] p-4 text-white">
                  <span className="text-xs text-[#D6EEDD]">Cost after subsidy (final payable)</span>
                  <div className="mt-1 text-2xl font-semibold font-mono-num">
                    {formatINR(data.final_payable_amount_inr)}
                  </div>
                  <span className="text-xs text-[#BBE2C8]">
                    Estimated net amount payable
                  </span>
                </div>
              </div>
            </Card>
          </section>

          {/* SECTION 4: ELECTRICITY BILL SAVINGS */}
          <section aria-labelledby="savings-heading" className="space-y-4">
            <h2 id="savings-heading" className="text-lg font-semibold text-[#111C16]">
              4. Electricity bill savings
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Monthly bill without solar"
                value={formatINR(data.monthly_bill_without_solar_inr)}
                context={`At ~₹${data.tariff_per_kwh_inr.toFixed(1)}/kWh`}
              />
              <StatCard
                label="Est. monthly bill after solar"
                value={formatINR(data.estimated_monthly_bill_after_solar_inr)}
                context="Includes minimum meter charge"
              />
              <StatCard
                label="Estimated monthly savings"
                value={formatINR(data.estimated_monthly_savings_inr)}
                context={`${formatINR(data.estimated_annual_savings_inr)} saved per year`}
                highlight
              />
              <StatCard
                label="Approximate payback period"
                value={data.payback_label}
                context="Based on cost after subsidy"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Minimal Bill Comparison Graph */}
              <Card className="lg:col-span-5">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-[#111C16]">
                    Monthly bill before vs after solar (₹)
                  </h3>
                  <p className="text-xs text-[#5F7166]">
                    Estimated reduction with {data.recommended_kw.toFixed(2)} kW system
                  </p>
                </div>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={billChartData}
                      margin={{ top: 12, right: 12, left: 4, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4ECE6" />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#5F7166', fontSize: 12 }}
                        axisLine={{ stroke: '#D7E2DA' }}
                        tickLine={false}
                      />
                      <YAxis
                        width={54}
                        tick={{ fill: '#5F7166', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => `₹${v}`}
                      />
                      <Tooltip
                        formatter={(val) => [formatINR(Number(val ?? 0)), 'Monthly bill']}
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: 'rgba(17, 28, 22, 0.12)',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="amount" fill="#0F3D26" radius={[6, 6, 0, 0]} barSize={56} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Simple 2 kW, 3 kW, 5 kW System Comparison */}
              <Card className="lg:col-span-7" padding="none">
                <div className="p-5 border-b border-[#111C16]/10">
                  <h3 className="text-sm font-semibold text-[#111C16]">
                    Compare feasible 2 kW, 3 kW & 5 kW systems
                  </h3>
                  <p className="text-xs text-[#5F7166] mt-0.5">
                    Shown for standard residential sizes that fit within your rooftop space
                  </p>
                </div>
                {data.tier_comparisons.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#111C16]/10 bg-[#F6FAF7] text-[#5F7166]">
                          <th className="py-2.5 px-4 font-medium">System</th>
                          <th className="py-2.5 px-3 text-right font-medium">After subsidy</th>
                          <th className="py-2.5 px-3 text-right font-medium">Monthly savings</th>
                          <th className="py-2.5 px-3 text-right font-medium">Annual savings</th>
                          <th className="py-2.5 px-4 text-right font-medium">Payback</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#111C16]/8">
                        {data.tier_comparisons.map((row) => (
                          <tr key={row.tier_label}>
                            <td className="py-3 px-4 font-medium text-[#111C16]">
                              {row.tier_label}
                              <span className="block text-[11px] text-[#5F7166] font-mono-num">
                                {row.installed_kw.toFixed(2)} kW ({row.panel_count} panels)
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right font-mono-num font-semibold text-[#111C16]">
                              {formatINR(row.final_cost_inr)}
                            </td>
                            <td className="py-3 px-3 text-right font-mono-num text-[#0F3D26]">
                              {formatINR(row.monthly_savings_inr)}
                            </td>
                            <td className="py-3 px-3 text-right font-mono-num text-[#43564B]">
                              {formatINR(row.annual_savings_inr)}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-num text-[#43564B]">
                              {row.payback_years ? `${row.payback_years.toFixed(1)} yrs` : 'Information unavailable'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-5 text-xs text-[#5F7166]">
                    Information unavailable — your usable rooftop space is below the 2 kW system threshold.
                  </div>
                )}
              </Card>
            </div>
          </section>

          {/* HOW IS THIS CALCULATED? */}
          <Card tint className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111C16]">
              <Info size={16} weight="regular" className="text-[#0F3D26]" />
              How is this calculated?
            </div>
            <ul className="space-y-1.5 text-xs text-[#43564B]">
              {data.how_calculated.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </Card>

          {/* DISCLAIMER */}
          <div className="rounded-xl border border-[#111C16]/12 bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#43564B]">
            <WarningCircle size={16} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
            <span>{data.disclaimer}</span>
          </div>
        </>
      ) : (
        <Card>
          <div className="py-12 text-center text-sm text-[#5F7166]">
            Calculating installation cost, government subsidy, and electricity savings...
          </div>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button variant="secondary" onClick={() => navigate('/assess/recommendations')}>
          <ArrowLeft size={16} weight="regular" />
          Back to recommendation
        </Button>
        <Button onClick={handleSaveToDashboard}>
          <Check size={16} weight="regular" />
          Save to dashboard
        </Button>
      </div>
    </AppShell>
  )
}
