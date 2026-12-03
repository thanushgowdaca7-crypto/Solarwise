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
    <div className="min-h-[100dvh] flex flex-col bg-[#FBF7EE] text-[#122019]">
      <Navbar />

      <main className="flex-1">
        {fullBleed ? (
          children
        ) : (
          <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
            {currentStep ? <StepProgress currentStep={currentStep} /> : null}
            {children}
          </div>
        )}
      </main>

      <footer className="border-t border-[#122019]/10 bg-[#FFFDF8]">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-6 text-[13px] text-[#5F7367] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#122019]">SolarWise</span>
            <span>Independent rooftop solar planning for India</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/dashboard" className="hover:text-[#122019] transition-colors">
              Dashboard
            </Link>
            <Link to="/assess/location" className="hover:text-[#122019] transition-colors">
              Site planner
            </Link>
            <Link to="/assess/recommendations" className="hover:text-[#122019] transition-colors">
              Recommendation
            </Link>
            <Link to="/assess/financial" className="hover:text-[#122019] transition-colors">
              Financial analysis
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
