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
      className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 ${
        highlight
          ? 'bg-[#0E2419] border-[#0E2419] text-[#FFFDF8] shadow-[0_6px_20px_rgba(35,20,11,0.16)]'
          : 'bg-[#FFFDF8] border-[#122019]/10 text-[#122019] shadow-[0_1px_3px_rgba(35,23,16,0.04)]'
      }`}
    >
      <span
        className={`text-[13px] font-medium ${
          highlight ? 'text-[#A7E3C0]' : 'text-[#415449]'
        }`}
      >
        {label}
      </span>
      <div className="text-[28px] leading-none font-semibold tabular-nums tracking-tight">
        {value}
      </div>
      {context ? (
        <span
          className={`text-xs ${
            highlight ? 'text-[#86D4A7]' : 'text-[#5F7367]'
          }`}
        >
          {context}
        </span>
      ) : null}
    </div>
  )
}
