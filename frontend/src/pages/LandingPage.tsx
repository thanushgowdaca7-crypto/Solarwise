import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Buildings,
  ChartBar,
  Compass,
  CurrencyInr,
  HouseLine,
  MapPin,
  SlidersHorizontal,
} from '@phosphor-icons/react'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useAssessment } from '../context/useAssessment'

const WORKFLOW_OVERVIEW = [
  {
    step: '01',
    title: 'Pin location',
    detail: 'Select your rooftop on OpenStreetMap and confirm your local DISCOM.',
    to: '/assess/location',
    icon: MapPin,
  },
  {
    step: '02',
    title: 'Map rooftop',
    detail: 'Enter terrace length, width, roof type, and nearby obstacles.',
    to: '/assess/rooftop',
    icon: Compass,
  },
  {
    step: '03',
    title: 'Log electricity usage',
    detail: 'Enter bill units or estimate consumption from household appliances.',
    to: '/assess/consumption',
    icon: SlidersHorizontal,
  },
  {
    step: '04',
    title: 'Review sizing',
    detail: 'Compare Small, Recommended, and Larger solar system options.',
    to: '/assess/recommendations',
    icon: ChartBar,
  },
  {
    step: '05',
    title: 'Check payback',
    detail: 'See installation cost, PM Surya Ghar subsidy, and bill savings.',
    to: '/assess/financial',
    icon: CurrencyInr,
  },
]

export function LandingPage() {
  const navigate = useNavigate()
  const { startNewAssessment } = useAssessment()

  const handleStart = () => {
    startNewAssessment()
    navigate('/assess/location')
  }

  return (
    <AppShell fullBleed>
      {/* Full-bleed Daylight Sky & Meadow Hero */}
      <section className="relative min-h-[calc(100dvh-64px)] flex items-center justify-center overflow-hidden bg-[#D7EAF7]">
        <img
          src="/hero-scene-bg.jpg"
          alt="Indian residential rooftop with solar panels at sunset"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Subtle readability scrim only behind the upper-center text */}
        <div
          aria-hidden="true"
          className="hero-scrim pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_34%,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.22)_46%,transparent_72%)]"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 pb-36 pt-8 text-center sm:px-6 lg:px-8">
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-semibold tracking-[-0.03em] text-[#122019] leading-[1.06]">
              Plan Your Rooftop Solar
              <br />
              with <span className="text-[#0F5A36]">Clear</span> Numbers
            </h1>
            <p className="mx-auto max-w-[52ch] text-base sm:text-lg text-[#1F2D25] leading-relaxed">
              Independent rooftop sizing, PVGIS tilt guidance, and PM Surya Ghar subsidy estimates for Indian households and small businesses.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Button size="lg" onClick={handleStart}>
                New assessment
                <ArrowRight size={16} weight="regular" />
              </Button>
              <Link to="/workspace">
                <Button variant="secondary" size="lg">
                  Open dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Five-step planning structure */}
      <section className="mx-auto w-full max-w-[1600px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl space-y-2 mb-8">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F1713]">
            Five structured steps from terrace to payback
          </h2>
          <p className="text-sm sm:text-base text-[#425449]">
            Jump directly to any stage below or walk through a guided assessment from start to finish.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WORKFLOW_OVERVIEW.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.step}
                to={item.to}
                className="group rounded-2xl border border-[#122019]/10 bg-[#FFFDF8] p-5 shadow-[0_2px_10px_rgba(35,23,16,0.04)] transition-[border-color,background-color,transform] duration-150 hover:border-[#0F5A36]/45 hover:bg-[#E7F3EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5A36]/40"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F5A36] text-white shadow-[0_4px_10px_rgba(194,87,26,0.22)]">
                    <Icon size={18} weight="regular" />
                  </span>
                  <span className="font-mono-num text-xs font-medium text-[#0F5A36]">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold text-[#122019] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-[#415449]">
                  {item.detail}
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Audience & sample snapshot section */}
      <section className="border-t border-[#122019]/10 bg-[#FFFDF8]">
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#122019]">
              Designed around Indian homes and small businesses
            </h2>
            <p className="text-sm sm:text-base text-[#415449] leading-relaxed">
              Whether evaluating a 3 kW home terrace under PM Surya Ghar or a commercial clinic roof, every screen keeps local DISCOM rules and roof realities in view.
            </p>
            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E7F3EB] text-[#0F5A36]">
                  <HouseLine size={18} weight="regular" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#122019]">Residential households</p>
                  <p className="text-[13px] text-[#415449]">
                    Net-metering readiness and official PM Surya Ghar subsidy tiers.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E7F3EB] text-[#0F5A36]">
                  <Buildings size={18} weight="regular" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#122019]">Clinics, shops, and workshops</p>
                  <p className="text-[13px] text-[#415449]">
                    Daytime load matching for commercial slab tariffs and terrace layouts.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card padding="lg" className="border-[#0F5A36]/20 bg-[#E7F3EB]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#0F5A36]/15">
                <div>
                  <p className="text-sm font-semibold text-[#122019]">
                    Example residential profile: Mysuru
                  </p>
                  <p className="text-xs text-[#415449]">
                    Mysuru, Karnataka · CESC Mysuru · PVGIS 17° South
                  </p>
                </div>
                <Link to="/assess/recommendations">
                  <Button variant="primary" size="sm">
                    Open recommendation
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 py-5 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[#415449]">Recommended size</p>
                  <p className="mt-1 text-xl font-semibold text-[#122019] font-mono-num">
                    3.85 kW
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#415449]">Annual generation</p>
                  <p className="mt-1 text-xl font-semibold text-[#122019] font-mono-num">
                    5,520 kWh
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#415449]">After subsidy</p>
                  <p className="mt-1 text-xl font-semibold text-[#0F5A36] font-mono-num">
                    ₹1,49,150
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#415449]">Est. payback</p>
                  <p className="mt-1 text-xl font-semibold text-[#122019] font-mono-num">
                    3.4 yrs
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#0F5A36]/15 bg-[#FFFDF8] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                <span className="text-[#415449]">
                  Includes ₹78,000 PM Surya Ghar residential central subsidy cap
                </span>
                <Link
                  to="/assess/financial"
                  className="font-semibold text-[#0F5A36] hover:underline whitespace-nowrap"
                >
                  View financial analysis
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </AppShell>
  )
}
