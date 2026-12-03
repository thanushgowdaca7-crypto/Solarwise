import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Buildings,
  Database,
  HouseLine,
  Plus,
} from '@phosphor-icons/react'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PlaceholderBanner } from '../components/ui/PlaceholderBanner'
import { StatCard } from '../components/ui/StatCard'
import { useAssessment } from '../context/useAssessment'
import {
  getAssessmentDetail,
  getBackendHealth,
  listAssessments,
} from '../services/api'
import type { AssessmentSummary, BackendHealth } from '../types/solar'
import { formatINR } from '../utils/format'

export function DashboardPage() {
  const navigate = useNavigate()
  const { startNewAssessment, loadAssessment, setRooftop, rooftop } = useAssessment()

  const [assessments, setAssessments] = useState<AssessmentSummary[]>([])
  const [health, setHealth] = useState<BackendHealth | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([listAssessments(), getBackendHealth()]).then(([items, healthRes]) => {
      if (!active) return
      setAssessments(items)
      setHealth(healthRes)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const handleStartNew = (propertyType: 'household' | 'small_business') => {
    startNewAssessment()
    setRooftop({ ...rooftop, property_type: propertyType })
    navigate('/assess/location')
  }

  const handleOpenAssessment = async (item: AssessmentSummary) => {
    const detail = await getAssessmentDetail(item.id)
    if (detail) {
      loadAssessment(detail)
    }
    navigate(item.status === 'Completed' ? '/assess/recommendations' : '/assess/location')
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
            Assessment workspace
          </h1>
          <p className="mt-1 text-sm text-[#43564B]">
            Start a new rooftop assessment or reopen a saved site profile.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => handleStartNew('household')}>
            <Plus size={16} weight="regular" />
            New assessment
          </Button>
        </div>
      </div>

      <PlaceholderBanner
        message={
          health
            ? `API connected (${health.data_mode} mode). Figures shown are initial placeholder values without active solar calculations.`
            : 'Showing local placeholder assessments. Start the FastAPI server to sync with backend API routes.'
        }
      />

      {/* Compact stat row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Saved site assessments"
          value={String(assessments.length)}
          context="2 completed, 1 draft in workspace"
        />
        <StatCard
          label="Sample recommended capacity"
          value="3.0 – 10.0 kW"
          context="Across household and clinic profiles"
        />
        <StatCard
          label="Backend data mode"
          value={health?.supabase_configured ? 'Supabase' : 'Placeholder'}
          context={
            health
              ? 'FastAPI server reachable'
              : 'Offline fallback active'
          }
          highlight
        />
      </div>

      {/* Start New Assessment Selector */}
      <section aria-labelledby="start-new-heading" className="space-y-3">
        <h2 id="start-new-heading" className="text-lg font-semibold text-[#111C16]">
          Start new assessment
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F5EC] text-[#0F3D26]">
                <HouseLine size={20} weight="regular" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#111C16]">
                  Household rooftop assessment
                </h3>
                <p className="mt-1 text-[13px] text-[#43564B] leading-relaxed">
                  For independent homes, duplexes, and residential terraces evaluating net metering and PM Surya Ghar subsidy tiers.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => handleStartNew('household')}>
                Start household plan
                <ArrowRight size={14} weight="regular" />
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F5EC] text-[#0F3D26]">
                <Buildings size={20} weight="regular" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#111C16]">
                  Small business rooftop assessment
                </h3>
                <p className="mt-1 text-[13px] text-[#43564B] leading-relaxed">
                  For clinics, retail shops, bakeries, and offices with high daytime load and commercial DISCOM tariffs.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => handleStartNew('small_business')}>
                Start business plan
                <ArrowRight size={14} weight="regular" />
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Previous Assessments Table / List */}
      <section aria-labelledby="previous-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="previous-heading" className="text-lg font-semibold text-[#111C16]">
            Previous assessments
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#5F7166]">
            <Database size={14} weight="regular" />
            {health?.supabase_configured ? 'Supabase PostgreSQL' : 'Placeholder records'}
          </span>
        </div>

        <Card padding="none" className="overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              <div className="h-10 rounded-lg bg-[#E8F5EC]/60" />
              <div className="h-10 rounded-lg bg-[#E8F5EC]/40" />
              <div className="h-10 rounded-lg bg-[#E8F5EC]/30" />
            </div>
          ) : assessments.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#43564B]">
              No assessments recorded yet. Start a household or small business assessment above.
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#111C16]/10 bg-[#F6FAF7] text-xs font-medium text-[#5F7166]">
                      <th className="py-3 px-5">Site</th>
                      <th className="py-3 px-4">Location & DISCOM</th>
                      <th className="py-3 px-4 text-right">Plant size</th>
                      <th className="py-3 px-4 text-right">Est. savings / yr</th>
                      <th className="py-3 px-4 text-right">Payback</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#111C16]/10 text-sm">
                    {assessments.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-[#F6FAF7]/70 transition-colors duration-150"
                      >
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-[#111C16]">{item.title}</div>
                          <div className="text-xs text-[#5F7166] mt-0.5">
                            {item.property_type === 'household' ? 'Household' : 'Small business'} · Updated {item.updated_at}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#43564B]">
                          <div>{item.city}, {item.state}</div>
                          <div className="text-xs text-[#5F7166] font-mono-num">{item.discom}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num font-medium text-[#111C16]">
                          {item.recommended_kw.toFixed(1)} kW
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num font-medium text-[#0F3D26]">
                          {formatINR(item.estimated_annual_savings_inr)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-[#43564B]">
                          {item.payback_years.toFixed(1)} yrs
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                              item.status === 'Completed'
                                ? 'bg-[#E8F5EC] text-[#0F3D26]'
                                : 'bg-[#F3F5F4] text-[#43564B]'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleOpenAssessment(item)}
                          >
                            Open
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-[#111C16]/10">
                {assessments.map((item) => (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#111C16]">{item.title}</p>
                        <p className="text-xs text-[#5F7166] mt-0.5">
                          {item.city}, {item.state} · {item.discom}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ${
                          item.status === 'Completed'
                            ? 'bg-[#E8F5EC] text-[#0F3D26]'
                            : 'bg-[#F3F5F4] text-[#43564B]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-[#5F7166] block">Plant</span>
                        <span className="font-mono-num font-medium text-[#111C16]">
                          {item.recommended_kw.toFixed(1)} kW
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5F7166] block">Savings / yr</span>
                        <span className="font-mono-num font-medium text-[#0F3D26]">
                          {formatINR(item.estimated_annual_savings_inr)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5F7166] block">Payback</span>
                        <span className="font-mono-num font-medium text-[#111C16]">
                          {item.payback_years.toFixed(1)} yrs
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={() => handleOpenAssessment(item)}
                    >
                      Open assessment
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </section>
    </AppShell>
  )
}
