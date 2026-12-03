import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check } from '@phosphor-icons/react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PlaceholderBanner } from '../components/ui/PlaceholderBanner'
import { StatCard } from '../components/ui/StatCard'
import { useAssessment } from '../context/useAssessment'
import { FALLBACK_FINANCIAL } from '../data/placeholderData'
import { getPlaceholderFinancial } from '../services/api'
import type { FinancialPayload } from '../types/solar'
import { formatINR } from '../utils/format'

export function FinancialPage() {
  const navigate = useNavigate()
  const { title, location, syncDraftStep } = useAssessment()
  const [data, setData] = useState<FinancialPayload>(FALLBACK_FINANCIAL)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    let active = true
    getPlaceholderFinancial().then((res) => {
      if (active) setData(res)
    })
    return () => {
      active = false
    }
  }, [])

  const { summary_cards: summary } = data

  const handleSaveToDashboard = async () => {
    await syncDraftStep('complete')
    setSavedNotice(true)
    setTimeout(() => {
      navigate('/dashboard')
    }, 400)
  }

  return (
    <AppShell currentStep={5}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
            Financial analysis
          </h1>
          <p className="mt-1 text-sm text-[#43564B]">
            {title} · {location.city}, {location.state} · Estimated 25-year savings outlook
          </p>
        </div>
        <Button onClick={handleSaveToDashboard}>
          <Check size={16} weight="regular" />
          {savedNotice ? 'Saved' : 'Save to dashboard'}
        </Button>
      </div>

      <PlaceholderBanner message={data.notice} />

      {/* Four summary stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Gross system cost"
          value={formatINR(summary.gross_system_cost_inr)}
          context="Turnkey EPC & net metering"
        />
        <StatCard
          label="PM Surya Ghar subsidy"
          value={formatINR(summary.central_subsidy_inr)}
          context="Central residential tier (placeholder)"
        />
        <StatCard
          label="Net homeowner outlay"
          value={formatINR(summary.net_outlay_inr)}
          context={`Simple payback: ${summary.payback_years.toFixed(1)} years`}
          highlight
        />
        <StatCard
          label="25-year net savings"
          value={formatINR(summary.twenty_five_year_net_savings_inr)}
          context={`Est. ${formatINR(summary.annual_savings_inr)} saved in year 1`}
        />
      </div>

      {/* Cumulative cashflow chart (8 cols) + Monthly bill impact & financing (4 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#111C16]">
              25-year cumulative solar savings
            </h2>
            <p className="text-xs text-[#5F7166]">
              Illustrative cumulative electricity bill savings across system life
            </p>
          </div>
          <div className="h-[300px] sm:h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.cashflow_25_years}
                margin={{ top: 14, right: 24, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="solarSavingsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F3D26" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0F3D26" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4ECE6" />
                <XAxis
                  dataKey="year"
                  padding={{ left: 8, right: 16 }}
                  tick={{ fill: '#5F7166', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={{ stroke: '#D7E2DA' }}
                  tickLine={false}
                />
                <YAxis
                  width={48}
                  tick={{ fill: '#5F7166', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: number) => `₹${Math.round(val / 100000)}L`}
                />
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: 'rgba(17, 28, 22, 0.12)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulative_savings_inr"
                  name="Cumulative savings"
                  stroke="#0F3D26"
                  strokeWidth={2}
                  fill="url(#solarSavingsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="lg:col-span-4 space-y-6">
          <Card tint>
            <h2 className="text-base font-semibold text-[#111C16] mb-3">
              Monthly bill comparison
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-white px-3.5 py-2.5 border border-[#111C16]/10">
                <span className="text-xs text-[#5F7166]">Before solar</span>
                <span className="font-mono-num text-base font-semibold text-[#111C16]">
                  {formatINR(summary.monthly_bill_before_inr)} / mo
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#0F3D26] px-3.5 py-2.5 text-white">
                <span className="text-xs text-[#D6EEDD]">Estimated after solar</span>
                <span className="font-mono-num text-base font-semibold">
                  {formatINR(summary.monthly_bill_after_inr)} / mo
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-[#111C16] mb-3">
              Payment modes
            </h2>
            <div className="space-y-3">
              {data.financing_options.map((opt) => (
                <div
                  key={opt.name}
                  className="rounded-lg border border-[#111C16]/10 bg-[#F6FAF7] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#111C16]">{opt.name}</span>
                    {opt.monthly_emi_inr > 0 ? (
                      <span className="font-mono-num text-xs font-semibold text-[#0F3D26]">
                        {formatINR(opt.monthly_emi_inr)}/mo
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-[#43564B]">{opt.note}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Itemized cost breakdown */}
      <Card>
        <h2 className="text-base font-semibold text-[#111C16] mb-4">
          Indicative turnkey cost breakdown
        </h2>
        <div className="space-y-3.5">
          {data.cost_breakdown.map((row) => (
            <div key={row.component} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-[#111C16] font-medium">{row.component}</span>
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
