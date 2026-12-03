import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { List, Plus, SunDim, X } from '@phosphor-icons/react'
import { useAssessment } from '../../context/useAssessment'
import { Button } from '../ui/Button'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/assess/location', label: 'Location' },
  { to: '/assess/rooftop', label: 'Rooftop' },
  { to: '/assess/consumption', label: 'Usage' },
  { to: '/assess/recommendations', label: 'Recommendation' },
  { to: '/assess/financial', label: 'Financials' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { startNewAssessment } = useAssessment()

  const handleNewAssessment = () => {
    startNewAssessment()
    setMobileOpen(false)
    navigate('/assess/location')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#111C16]/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#111C16] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D26]/40 rounded-lg py-1"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3D26] text-[#E8F5EC]">
            <SunDim size={18} weight="regular" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">SolarWise</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-[14px] font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#E8F5EC] text-[#0F3D26]'
                    : 'text-[#43564B] hover:text-[#111C16] hover:bg-[#F6FAF7]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Button size="sm" onClick={handleNewAssessment}>
            <Plus size={16} weight="regular" />
            New assessment
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#111C16]/12 bg-white text-[#111C16] hover:bg-[#E8F5EC]"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="lg:hidden border-t border-[#111C16]/10 bg-white px-4 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#E8F5EC] text-[#0F3D26]'
                      : 'text-[#43564B] hover:text-[#111C16] hover:bg-[#F6FAF7]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 pt-3 border-t border-[#111C16]/10">
            <Button className="w-full" onClick={handleNewAssessment}>
              <Plus size={16} weight="regular" />
              New assessment
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  )
}
