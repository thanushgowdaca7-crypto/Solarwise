import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Navbar } from './Navbar'
import { StepProgress } from './StepProgress'

interface AppShellProps {
  children: ReactNode
  currentStep?: 1 | 2 | 3 | 4 | 5
  fullBleed?: boolean
}

export function AppShell({ children, currentStep, fullBleed = false }: AppShellProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F6FAF7] text-[#111C16]">
      <Navbar />

      <main className="flex-1">
        {fullBleed ? (
          children
        ) : (
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
            {currentStep ? <StepProgress currentStep={currentStep} /> : null}
            {children}
          </div>
        )}
      </main>

      <footer className="border-t border-[#111C16]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[13px] text-[#5F7166] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#111C16]">SolarWise</span>
            <span>Independent rooftop solar planning for India</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/dashboard" className="hover:text-[#111C16] transition-colors">
              Dashboard
            </Link>
            <Link to="/assess/location" className="hover:text-[#111C16] transition-colors">
              Site planner
            </Link>
            <Link to="/assess/recommendations" className="hover:text-[#111C16] transition-colors">
              Recommendation
            </Link>
            <Link to="/assess/financial" className="hover:text-[#111C16] transition-colors">
              Financial analysis
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
