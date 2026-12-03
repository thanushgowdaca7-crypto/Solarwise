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
      className={`rounded-xl border ${
        tint
          ? 'bg-[#E8F5EC] border-[#0F3D26]/15'
          : 'bg-white border-[#111C16]/10 shadow-[0_1px_2px_rgba(17,28,22,0.04)]'
      } ${paddingClasses[padding]} ${className}`}
    >
      {children}
    </div>
  )
}
