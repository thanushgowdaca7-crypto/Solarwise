import { useMemo, useState } from 'react'
import {
  CaretDown,
  CaretUp,
  ChartBar,
  Check,
  Scales,
  ShieldCheck,
  Sparkle,
} from '@phosphor-icons/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  MARKET_AVG_RATE_INR_PER_W,
  SOLAR_PANEL_BRANDS,
  type SolarPanelBrand,
  type TechFilter,
} from '../../data/solarBrands'
import { formatINR } from '../../utils/format'
import { Card } from '../ui/Card'

interface SolarBrandComparisonCardProps {
  recommendedKw: number
}

type SortKey = 'default' | 'rate-asc' | 'efficiency-desc' | 'warranty-desc'
type ChartMetric = 'cost' | 'rate' | 'efficiency'

const TECH_FILTERS: Array<{ id: TechFilter; label: string }> = [
  { id: 'all', label: 'All brands (10)' },
  { id: 'topcon', label: 'N-Type TOPCon' },
  { id: 'mono-perc', label: 'Mono PERC' },
  { id: 'legacy', label: 'Poly / Legacy' },
]

const BAR_COLORS = ['#0F5A36', '#1B7A4B', '#3E9B6A']

export function SolarBrandComparisonCard({
  recommendedKw,
}: SolarBrandComparisonCardProps) {
  const [selectedKw, setSelectedKw] = useState<number>(recommendedKw)
  const [techFilter, setTechFilter] = useState<TechFilter>('all')
  const [sortBy, setSortBy] = useState<SortKey>('default')
  const [chartMetric, setChartMetric] = useState<ChartMetric>('cost')
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'tata-power-solar',
    'adani-solar',
    'waaree-energies',
  ])
  const [showAllTable, setShowAllTable] = useState(false)

  const sizeOptions = useMemo(() => {
    const base = [
      { label: `Your plan (${recommendedKw.toFixed(2)} kW)`, kw: recommendedKw },
      { label: '3 kW', kw: 3 },
      { label: '5 kW', kw: 5 },
      { label: '10 kW', kw: 10 },
    ]
    // Deduplicate if recommendedKw is exactly 3, 5, or 10
    const seen = new Set<string>()
    return base.filter((opt) => {
      const key = opt.kw.toFixed(2)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [recommendedKw])

  const filteredBrands = useMemo(() => {
    const list =
      techFilter === 'all'
        ? [...SOLAR_PANEL_BRANDS]
        : SOLAR_PANEL_BRANDS.filter((b) => b.techCategory === techFilter)

    if (sortBy === 'rate-asc') {
      list.sort((a, b) => a.avgRateInrPerW - b.avgRateInrPerW)
    } else if (sortBy === 'efficiency-desc') {
      list.sort((a, b) => b.efficiencyMaxPct - a.efficiencyMaxPct)
    } else if (sortBy === 'warranty-desc') {
      list.sort(
        (a, b) =>
          b.productWarrantyMaxYrs - a.productWarrantyMaxYrs ||
          b.outputWarrantyMaxYrs - a.outputWarrantyMaxYrs,
      )
    }
    return list
  }, [techFilter, sortBy])

  const comparedBrands = useMemo(() => {
    const map = new Map(SOLAR_PANEL_BRANDS.map((b) => [b.id, b]))
    return selectedIds
      .map((id) => map.get(id))
      .filter((b): b is SolarPanelBrand => Boolean(b))
  }, [selectedIds])

  const toggleBrandSelection = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        // Keep at least 1 brand selected
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id]
      }
      return [...prev, id]
    })
  }

  const watts = Math.round(selectedKw * 1000)

  const chartData = useMemo(() => {
    return comparedBrands.map((brand) => {
      const estPanelCost = Math.round(brand.avgRateInrPerW * watts)
      return {
        name: brand.name.replace(' Pvt. Ltd.', '').replace(' Energies', ''),
        value:
          chartMetric === 'cost'
            ? estPanelCost
            : chartMetric === 'rate'
              ? brand.avgRateInrPerW
              : brand.efficiencyMaxPct,
      }
    })
  }, [comparedBrands, chartMetric, watts])

  const marketAvgPanelCost = Math.round(MARKET_AVG_RATE_INR_PER_W * watts)

  return (
    <section aria-labelledby="brand-comparison-heading" className="space-y-4">
      <Card className="space-y-5 border-[#0F5A36]/20">
        {/* Header + System Size Selector */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F3EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5A36]">
              <Scales size={12} weight="regular" />
              Interactive Brand Comparison
            </div>
            <h2 id="brand-comparison-heading" className="text-lg font-semibold text-[#122019]">
              Compare top Indian solar panel brands
            </h2>
            <p className="text-xs text-[#415449]">
              Select up to 3 brands below to compare efficiency, warranty, and estimated panel cost for{' '}
              <strong className="text-[#122019]">{selectedKw.toFixed(2)} kW ({watts.toLocaleString('en-IN')} W)</strong>.
              Market average across all 10 brands: <strong className="text-[#0F5A36]">₹{MARKET_AVG_RATE_INR_PER_W}/W</strong> ({formatINR(marketAvgPanelCost)} panels).
            </p>
          </div>

          {/* System Size Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#122019]/10 bg-[#FBF7EE] p-1.5 shrink-0">
            {sizeOptions.map((opt) => {
              const active = Math.abs(selectedKw - opt.kw) < 0.01
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedKw(opt.kw)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0E2419] text-white'
                      : 'text-[#415449] hover:bg-[#E7F3EB] hover:text-[#122019]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-b border-[#122019]/10 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {TECH_FILTERS.map((f) => {
              const active = techFilter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTechFilter(f.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F5A36] text-white'
                      : 'border border-[#122019]/12 bg-[#FEFBF3] text-[#415449] hover:bg-[#E7F3EB]'
                  }`}
                >
                  {f.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="brand-sort" className="text-xs font-medium text-[#5F7367] whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="brand-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-8 rounded-lg border border-[#122019]/15 bg-[#FEFBF3] px-2.5 text-xs text-[#122019] focus:border-[#0F5A36] focus:outline-none"
            >
              <option value="default">Popular order</option>
              <option value="rate-asc">Lowest avg rate (₹/W)</option>
              <option value="efficiency-desc">Highest efficiency (%)</option>
              <option value="warranty-desc">Longest product warranty</option>
            </select>
          </div>
        </div>

        {/* Interactive Brand Chips */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#5F7367]">
            Pick up to 3 brands to compare ({selectedIds.length}/3 selected):
          </div>
          <div className="flex flex-wrap gap-2">
            {filteredBrands.map((brand) => {
              const isSelected = selectedIds.includes(brand.id)
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => toggleBrandSelection(brand.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0F5A36] bg-[#E7F3EB] text-[#0F5A36] shadow-xs'
                      : 'border-[#122019]/12 bg-[#FEFBF3] text-[#415449] hover:border-[#0F5A36]/40 hover:bg-[#E7F3EB]/50'
                  }`}
                >
                  {isSelected ? <Check size={13} weight="bold" /> : null}
                  <span>{brand.name}</span>
                  <span className="font-mono-num text-[11px] opacity-80">
                    ₹{brand.avgRateInrPerW}/W
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Visual Bar Chart + Side-by-Side Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive Chart (5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-[#122019]/10 bg-[#FBF7EE] p-4 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#122019]">
                <ChartBar size={15} weight="regular" className="text-[#0F5A36]" />
                Visual comparison
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-[#122019]/10 bg-[#FFFDF8] p-0.5">
                {(
                  [
                    { id: 'cost', label: 'Panel Cost' },
                    { id: 'rate', label: '₹/W' },
                    { id: 'efficiency', label: 'Efficiency' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChartMetric(m.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                      chartMetric === m.id
                        ? 'bg-[#0F5A36] text-white'
                        : 'text-[#5F7367] hover:text-[#122019]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DCE5DF" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#5F7367', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={58}
                    domain={chartMetric === 'efficiency' ? [18, 25] : [0, 'auto']}
                    tick={{ fill: '#5F7367', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) =>
                      chartMetric === 'cost'
                        ? `₹${Math.round(v / 1000)}k`
                        : chartMetric === 'rate'
                          ? `₹${v}`
                          : `${v}%`
                    }
                  />
                  <Tooltip
                    formatter={(val) => {
                      const raw = Array.isArray(val) ? val[0] : val
                      const num = Number(raw ?? 0)
                      if (chartMetric === 'cost') return [formatINR(num), `${selectedKw.toFixed(1)} kW Panel Cost`]
                      if (chartMetric === 'rate') return [`₹${num}/W`, 'Avg Rate']
                      return [`${num}%`, 'Max Efficiency']
                    }}
                    contentStyle={{
                      backgroundColor: '#FFFDF8',
                      borderColor: 'rgba(18, 32, 25, 0.14)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={54}>
                    {chartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="text-[11px] text-[#5F7367]">
              Panel-only estimate (modules before inverter, mounting &amp; installation).
            </div>
          </div>

          {/* Side-by-Side Selected Brand Cards (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {comparedBrands.map((brand) => {
              const estCost = Math.round(brand.avgRateInrPerW * watts)
              const minCost = Math.round(brand.minRateInrPerW * watts)
              const maxCost = Math.round(brand.maxRateInrPerW * watts)
              const effBarPct = Math.min(100, Math.max(30, ((brand.efficiencyMaxPct - 18) / 6.5) * 100))

              return (
                <div
                  key={brand.id}
                  className="rounded-xl border border-[#122019]/12 bg-[#FEFBF3] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#122019] leading-snug">
                          {brand.name}
                        </h3>
                        <p className="text-[11px] text-[#5F7367]">{brand.model}</p>
                      </div>
                    </div>

                    <span className="inline-block rounded-md bg-[#E7F3EB] px-2 py-0.5 text-[10px] font-semibold text-[#0F5A36]">
                      {brand.cellTechnology}
                    </span>

                    <div className="pt-1">
                      <div className="text-[11px] text-[#5F7367]">
                        Est. panels ({selectedKw.toFixed(1)} kW)
                      </div>
                      <div className="text-lg font-semibold font-mono-num text-[#122019]">
                        {formatINR(estCost)}
                      </div>
                      <div className="text-[11px] font-mono-num text-[#415449]">
                        ₹{brand.minRateInrPerW}–₹{brand.maxRateInrPerW}/W (avg ₹{brand.avgRateInrPerW}/W)
                      </div>
                      <div className="text-[10px] text-[#5F7367] font-mono-num">
                        Range: {formatINR(minCost)} – {formatINR(maxCost)}
                      </div>
                    </div>

                    {/* Efficiency visual bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#5F7367] inline-flex items-center gap-1">
                          <Sparkle size={11} weight="regular" className="text-[#0F5A36]" />
                          Efficiency
                        </span>
                        <span className="font-mono-num font-semibold text-[#0F5A36]">
                          {brand.efficiencyLabel}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#E7F3EB] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F5A36]"
                          style={{ width: `${effBarPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 text-[11px] text-[#415449] pt-1">
                      <ShieldCheck size={13} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#122019]">Warranty:</strong> {brand.warrantyLabel}
                      </span>
                    </div>
                  </div>

                  <p className="border-t border-[#122019]/10 pt-2.5 text-[11px] text-[#415449] leading-relaxed">
                    {brand.keyDifference}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Toggleable All 10 Brands Table */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowAllTable((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5A36] hover:underline cursor-pointer"
          >
            {showAllTable ? <CaretUp size={14} weight="bold" /> : <CaretDown size={14} weight="bold" />}
            {showAllTable
              ? 'Hide full 10-brand comparison table'
              : `View all 10 brands & ${selectedKw.toFixed(1)} kW / 3 kW / 5 kW / 10 kW panel cost table`}
          </button>

          {showAllTable ? (
            <div className="mt-3 overflow-x-auto rounded-xl border border-[#122019]/10">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#122019]/10 bg-[#FBF7EE] text-[#5F7367]">
                    <th className="py-2.5 px-3 font-medium">Brand &amp; Model</th>
                    <th className="py-2.5 px-3 font-medium">Tech</th>
                    <th className="py-2.5 px-3 font-medium">Efficiency</th>
                    <th className="py-2.5 px-3 text-right font-medium">Avg ₹/W</th>
                    <th className="py-2.5 px-3 text-right font-medium">3 kW Panels</th>
                    <th className="py-2.5 px-3 text-right font-medium">5 kW Panels</th>
                    <th className="py-2.5 px-3 text-right font-medium">10 kW Panels</th>
                    <th className="py-2.5 px-3 font-medium">Warranty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#122019]/8">
                  {filteredBrands.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => toggleBrandSelection(b.id)}
                      className={`cursor-pointer transition-colors hover:bg-[#E7F3EB]/40 ${
                        selectedIds.includes(b.id) ? 'bg-[#E7F3EB]/60' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#122019]">{b.name}</div>
                        <div className="text-[11px] text-[#5F7367]">{b.model}</div>
                      </td>
                      <td className="py-2.5 px-3 text-[#415449]">{b.cellTechnology}</td>
                      <td className="py-2.5 px-3 font-mono-num text-[#0F5A36]">{b.efficiencyLabel}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-[#122019]">
                        ₹{b.avgRateInrPerW}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#415449]">
                        {formatINR(Math.round(b.avgRateInrPerW * 3000))}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#415449]">
                        {formatINR(Math.round(b.avgRateInrPerW * 5000))}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#415449]">
                        {formatINR(Math.round(b.avgRateInrPerW * 10000))}
                      </td>
                      <td className="py-2.5 px-3 text-[#415449]">{b.warrantyLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </Card>
    </section>
  )
}
