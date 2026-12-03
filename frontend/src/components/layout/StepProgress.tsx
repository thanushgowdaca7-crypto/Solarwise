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
    <div className="rounded-xl border border-[#111C16]/10 bg-white px-4 py-3.5 sm:px-6">
      <div className="flex items-center justify-between gap-2 mb-2.5 sm:hidden">
        <span className="text-xs font-medium text-[#5F7166] font-mono-num">
          Step {currentStep} of {WORKFLOW_STEPS.length}
        </span>
        <span className="text-xs font-medium text-[#0F3D26]">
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
                className="group flex flex-col gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D26]/40"
              >
                <div className="h-1.5 w-full rounded-full bg-[#E8F5EC] overflow-hidden">
                  <div
                    className={`h-full transition-colors duration-200 ${
                      isCompleted || isCurrent ? 'bg-[#0F3D26]' : 'bg-transparent'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-mono-num font-medium transition-colors ${
                      isCurrent
                        ? 'bg-[#0F3D26] text-white'
                        : isCompleted
                        ? 'bg-[#D6EEDD] text-[#0F3D26]'
                        : 'bg-[#F6FAF7] text-[#5F7166] border border-[#111C16]/10'
                    }`}
                  >
                    {isCompleted ? <Check size={12} weight="bold" /> : step.id}
                  </span>
                  <span
                    className={`hidden sm:inline truncate text-[13px] font-medium ${
                      isCurrent
                        ? 'text-[#111C16]'
                        : isCompleted
                        ? 'text-[#0F3D26]'
                        : 'text-[#5F7166] group-hover:text-[#111C16]'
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
