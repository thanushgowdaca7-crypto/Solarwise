import { Link } from 'react-router-dom'
import { Check } from '@phosphor-icons/react'

interface WorkflowStep {
  id: number
  label: string
  path: string
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  { id: 1, label: 'Location', path: '/assess/location' },
  { id: 2, label: 'Rooftop', path: '/assess/rooftop' },
  { id: 3, label: 'Consumption', path: '/assess/consumption' },
  { id: 4, label: 'Recommendation', path: '/assess/recommendations' },
  { id: 5, label: 'Financial analysis', path: '/assess/financial' },
]

interface StepProgressProps {
  currentStep: 1 | 2 | 3 | 4 | 5
}

export function StepProgress({ currentStep }: StepProgressProps) {
  return (
    <div className="rounded-2xl border border-[#122019]/10 bg-[#FFFDF8] px-4 py-3.5 sm:px-6 shadow-[0_1px_3px_rgba(35,23,16,0.04)]">
      <div className="flex items-center justify-between gap-2 mb-2.5 sm:hidden">
        <span className="text-xs font-medium text-[#5F7367] font-mono-num">
          Step {currentStep} of {WORKFLOW_STEPS.length}
        </span>
        <span className="text-xs font-medium text-[#0F5A36]">
          {WORKFLOW_STEPS[currentStep - 1]?.label}
        </span>
      </div>

      <ol className="grid grid-cols-5 gap-2 sm:gap-4" aria-label="Assessment progress">
        {WORKFLOW_STEPS.map((step) => {
          const isCompleted = step.id < currentStep
          const isCurrent = step.id === currentStep

          return (
            <li key={step.id} className="min-w-0">
              <Link
                to={step.path}
                className="group flex flex-col gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5A36]/40"
              >
                <div className="h-1.5 w-full rounded-full bg-[#E7F3EB] overflow-hidden">
                  <div
                    className={`h-full transition-colors duration-200 ${
                      isCompleted || isCurrent ? 'bg-[#0F5A36]' : 'bg-transparent'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-mono-num font-medium transition-colors ${
                      isCurrent
                        ? 'bg-[#0E2419] text-[#FFFDF8]'
                        : isCompleted
                        ? 'bg-[#E7F3EB] text-[#0F5A36]'
                        : 'bg-[#FBF7EE] text-[#5F7367] border border-[#122019]/10'
                    }`}
                  >
                    {isCompleted ? <Check size={12} weight="bold" /> : step.id}
                  </span>
                  <span
                    className={`hidden sm:inline truncate text-[13px] font-medium ${
                      isCurrent
                        ? 'text-[#122019]'
                        : isCompleted
                        ? 'text-[#0F5A36]'
                        : 'text-[#5F7367] group-hover:text-[#122019]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
