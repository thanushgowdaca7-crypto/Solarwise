import { Info } from '@phosphor-icons/react'

interface PlaceholderBannerProps {
  message?: string
}

export function PlaceholderBanner({
  message = 'Preview mode with sample Indian solar placeholder data. Calculation models are not connected yet.',
}: PlaceholderBannerProps) {
  return (
    <div className="flex items-start sm:items-center gap-2.5 rounded-lg border border-[#0F3D26]/15 bg-[#E8F5EC] px-3.5 py-2.5 text-[13px] text-[#111C16]">
      <Info size={16} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5 sm:mt-0" />
      <span>{message}</span>
    </div>
  )
}
