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
    detail: 'Capture terrace type, usable sq.ft, tilt, orientation, and shade.',
    to: '/assess/rooftop',
    icon: Compass,
  },
  {
    step: '03',
    title: 'Log electricity usage',
    detail: 'Enter monthly bill, kWh units, sanctioned load, and daytime share.',
    to: '/assess/consumption',
    icon: SlidersHorizontal,
  },
  {
    step: '04',
    title: 'Review sizing',
    detail: 'Inspect kW capacity, panel count, and monthly generation vs usage.',
    to: '/assess/recommendations',
    icon: ChartBar,
  },
  {
    step: '05',
    title: 'Check payback',
    detail: 'Compare gross cost, PM Surya Ghar subsidy, and 25-year savings.',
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
      {/* Hero: Asymmetric Split */}
      <section className="border-b border-[#111C16]/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pt-16">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#111C16] leading-[1.08]">
              Plan rooftop solar with clear numbers, before talking to installers
            </h1>
            <p className="text-base sm:text-lg text-[#43564B] leading-relaxed max-w-[54ch]">
              SolarWise gives Indian households and small businesses an independent workspace to scope roof capacity, DISCOM rules, and 25-year bill savings.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" onClick={handleStart}>
                New assessment
                <ArrowRight size={16} weight="regular" />
              </Button>
              <Link to="/dashboard">
                <Button variant="secondary" size="lg">
                  Open dashboard
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#111C16]/12 bg-[#F6FAF7]">
              <img
                src="/hero-rooftop.jpg"
                alt="Monocrystalline solar panels mounted on a sunlit Indian residential concrete terrace"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111C16]/10 bg-white px-4 py-3 text-xs text-[#43564B]">
                <span>Sample residential profile: 5.0 kW on-grid RCC terrace</span>
                <span className="font-mono-num font-medium text-[#0F3D26]">
                  Est. offset 88% (Preview)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Five-step planning structure */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl space-y-2 mb-8">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
            Five structured steps from terrace to payback
          </h2>
          <p className="text-sm sm:text-base text-[#43564B]">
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
                className="group rounded-xl border border-[#111C16]/10 bg-white p-5 transition-[border-color,background-color] duration-150 hover:border-[#0F3D26]/35 hover:bg-[#E8F5EC]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D26]/40"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F5EC] text-[#0F3D26]">
                    <Icon size={18} weight="regular" />
                  </span>
                  <span className="font-mono-num text-xs text-[#5F7166]">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold text-[#111C16] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-[#43564B]">
                  {item.detail}
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Audience & sample snapshot section */}
      <section className="border-t border-[#111C16]/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
              Designed around Indian homes and small businesses
            </h2>
            <p className="text-sm sm:text-base text-[#43564B] leading-relaxed">
              Whether evaluating a 3 kW home terrace under PM Surya Ghar or a 10 kW commercial clinic roof, every screen keeps local DISCOM rules and roof realities in view.
            </p>
            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F5EC] text-[#0F3D26]">
                  <HouseLine size={18} weight="regular" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#111C16]">Residential households</p>
                  <p className="text-[13px] text-[#43564B]">
                    Single or three-phase net-metering readiness and central subsidy visibility.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F5EC] text-[#0F3D26]">
                  <Buildings size={18} weight="regular" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#111C16]">Clinics, shops, and workshops</p>
                  <p className="text-[13px] text-[#43564B]">
                    Daytime load matching for high commercial slab tariffs and metal-shed roofs.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card padding="lg" className="bg-[#F6FAF7]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#111C16]/10">
                <div>
                  <p className="text-sm font-semibold text-[#111C16]">
                    Sample output: Indiranagar Duplex Residence
                  </p>
                  <p className="text-xs text-[#5F7166]">
                    Bengaluru, Karnataka · BESCOM · Placeholder preview
                  </p>
                </div>
                <Link to="/assess/recommendations">
                  <Button variant="secondary" size="sm">
                    Inspect sample
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 py-5 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[#5F7166]">System size</p>
                  <p className="mt-1 text-xl font-semibold text-[#111C16] font-mono-num">
                    5.0 kW
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5F7166]">Annual generation</p>
                  <p className="mt-1 text-xl font-semibold text-[#111C16] font-mono-num">
                    7,250 kWh
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5F7166]">Net outlay</p>
                  <p className="mt-1 text-xl font-semibold text-[#0F3D26] font-mono-num">
                    ₹2,17,000
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5F7166]">Simple payback</p>
                  <p className="mt-1 text-xl font-semibold text-[#111C16] font-mono-num">
                    3.8 yrs
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#111C16]/10 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                <span className="text-[#43564B]">
                  Includes ₹78,000 PM Surya Ghar residential central subsidy placeholder
                </span>
                <Link
                  to="/assess/financial"
                  className="font-medium text-[#0F3D26] hover:underline whitespace-nowrap"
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
