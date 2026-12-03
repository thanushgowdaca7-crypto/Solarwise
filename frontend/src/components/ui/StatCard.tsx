interface StatCardProps {
  label: string
  value: string
  context?: string
  highlight?: boolean
}

export function StatCard({
  label,
  value,
  context,
  highlight = false,
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border p-5 flex flex-col justify-between gap-3 ${
        highlight
          ? 'bg-[#0F3D26] border-[#0F3D26] text-white'
          : 'bg-white border-[#111C16]/10 text-[#111C16] shadow-[0_1px_2px_rgba(17,28,22,0.04)]'
      }`}
    >
      <span
        className={`text-[13px] font-medium ${
          highlight ? 'text-[#D6EEDD]' : 'text-[#43564B]'
        }`}
      >
        {label}
      </span>
      <div className="text-[28px] leading-none font-medium tabular-nums tracking-tight">
        {value}
      </div>
      {context ? (
        <span
          className={`text-xs ${
            highlight ? 'text-[#BBE2C8]' : 'text-[#5F7166]'
          }`}
        >
          {context}
        </span>
      ) : null}
    </div>
  )
}
