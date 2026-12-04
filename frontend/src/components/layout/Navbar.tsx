import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { List, Moon, Plus, Sun, SunDim, X } from '@phosphor-icons/react'
import { useTheme } from '../../context/useTheme'
import { useAssessment } from '../../context/useAssessment'
import { Button } from '../ui/Button'

const NAV_LINKS = [
  { to: '/workspace', label: 'Dashboard' },
  { to: '/assess/location', label: 'Location' },
  { to: '/assess/rooftop', label: 'Rooftop' },
  { to: '/assess/consumption', label: 'Usage' },
  { to: '/assess/recommendations', label: 'Recommendation' },
  { to: '/assess/financial', label: 'Financials' },
  { to: '/providers', label: 'Providers' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { startNewAssessment } = useAssessment()
  const { theme, toggleTheme } = useTheme()

  const handleNewAssessment = () => {
    startNewAssessment()
    setMobileOpen(false)
    navigate('/assess/location')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#122019]/10 bg-[#FFFDF8]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-[#122019] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5A36]/40 rounded-lg py-1"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0E2419] text-[#86D4A7]">
            <SunDim size={18} weight="regular" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">SolarWise.</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-[14px] font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#E7F3EB] text-[#0F5A36]'
                    : 'text-[#415449] hover:text-[#122019] hover:bg-[#EFECE2]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#122019]/15 bg-[#FEFBF3] px-3 text-xs font-medium text-[#122019] hover:bg-[#E7F3EB] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun size={15} weight="regular" className="text-[#0F5A36]" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon size={15} weight="regular" className="text-[#0F5A36]" />
                <span>Dark</span>
              </>
            )}
          </button>
          <Button size="sm" onClick={handleNewAssessment}>
            <Plus size={15} weight="regular" />
            New assessment
          </Button>
        </div>

        <div className="lg:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#122019]/12 bg-[#FEFBF3] text-[#122019] hover:bg-[#E7F3EB] cursor-pointer"
          >
            {theme === 'dark' ? <Sun size={18} weight="regular" /> : <Moon size={18} weight="regular" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111613]/12 bg-white text-[#111613] hover:bg-[#EAF6EE]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="lg:hidden border-t border-[#111613]/10 bg-white px-4 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-full text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#EAF6EE] text-[#15803D]'
                      : 'text-[#4A5550] hover:text-[#111613] hover:bg-[#F7F9F8]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 pt-3 border-t border-[#111613]/10">
            <Button className="w-full" onClick={handleNewAssessment}>
              <Plus size={15} weight="regular" />
              New assessment
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  )
}
