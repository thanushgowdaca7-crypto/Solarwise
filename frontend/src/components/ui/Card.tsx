import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  tint?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
}

export function Card({
  children,
  className = '',
  tint = false,
  padding = 'md',
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border ${
        tint
          ? 'bg-[#E7F3EB] border-[#0F5A36]/22'
          : 'bg-[#FFFDF8] border-[#122019]/10 shadow-[0_2px_10px_rgba(35,23,16,0.04)]'
      } ${paddingClasses[padding]} ${className}`}
    >
      {children}
    </div>
  )
}
