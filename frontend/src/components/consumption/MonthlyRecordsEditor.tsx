import { Plus, Trash } from '@phosphor-icons/react'
import type { MonthlyBillRecord } from '../../types/solar'
import { Button } from '../ui/Button'
import { TextInput } from '../ui/FormField'

interface MonthlyRecordsEditorProps {
  records: MonthlyBillRecord[]
  billKnowsUnits: boolean
  onChange: (records: MonthlyBillRecord[]) => void
}

const MONTH_PRESETS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export function MonthlyRecordsEditor({
  records,
  billKnowsUnits,
  onChange,
}: MonthlyRecordsEditorProps) {
  const handleAddRecord = () => {
    const nextMonth = MONTH_PRESETS[records.length % MONTH_PRESETS.length]
    const nextRecord: MonthlyBillRecord = {
      id: `rec-${Date.now()}-${records.length}`,
      month_label: nextMonth,
      units_kwh: billKnowsUnits ? 520 : null,
      bill_inr: 4400,
    }
    onChange([...records, nextRecord])
  }

  const handleLoadSampleMonths = () => {
    onChange([
      { id: 'rec-jan', month_label: 'Jan', units_kwh: billKnowsUnits ? 480 : null, bill_inr: 3900 },
      { id: 'rec-apr', month_label: 'Apr', units_kwh: billKnowsUnits ? 720 : null, bill_inr: 6400 },
      { id: 'rec-aug', month_label: 'Aug', units_kwh: billKnowsUnits ? 540 : null, bill_inr: 4600 },
    ])
  }

  const handleUpdate = (id: string, patch: Partial<MonthlyBillRecord>) => {
    onChange(records.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  const handleRemove = (id: string) => {
    onChange(records.filter((r) => r.id !== id))
  }

  return (
    <div className="rounded-xl border border-[#122019]/10 bg-[#FBF7EE] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#122019]">
            Multiple monthly bill records (optional)
          </h3>
          <p className="text-xs text-[#5F7367]">
            Add 2 or more months to average seasonal highs and lows automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {records.length === 0 ? (
            <Button variant="ghost" size="sm" onClick={handleLoadSampleMonths}>
              Load 3-month sample
            </Button>
          ) : null}
          <Button variant="secondary" size="sm" onClick={handleAddRecord}>
            <Plus size={14} weight="regular" />
            Add month
          </Button>
        </div>
      </div>

      {records.length > 0 ? (
        <div className="space-y-2.5">
          <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-1 text-[11px] font-medium text-[#5F7367]">
            <span className="col-span-3">Month</span>
            <span className="col-span-4">Units (kWh)</span>
            <span className="col-span-4">Bill amount (₹)</span>
            <span className="col-span-1 text-right">Remove</span>
          </div>

          {records.map((rec) => (
            <div
              key={rec.id}
              className="grid grid-cols-1 gap-2 rounded-lg border border-[#122019]/10 bg-white p-2.5 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-3">
                <TextInput
                  aria-label="Month label"
                  className="h-9 text-xs"
                  value={rec.month_label}
                  onChange={(e) => handleUpdate(rec.id, { month_label: e.target.value })}
                  placeholder="e.g. Apr 2026"
                />
              </div>

              <div className="sm:col-span-4">
                <TextInput
                  aria-label="Units in kWh"
                  type="number"
                  min={0}
                  max={100000}
                  className="h-9 font-mono-num text-xs"
                  placeholder={billKnowsUnits ? 'kWh units' : 'Optional kWh'}
                  value={rec.units_kwh ?? ''}
                  onChange={(e) => {
                    const val = e.target.value.trim()
                    handleUpdate(rec.id, { units_kwh: val === '' ? null : Number(val) })
                  }}
                />
              </div>

              <div className="sm:col-span-4">
                <TextInput
                  aria-label="Bill amount in INR"
                  type="number"
                  min={0}
                  max={500000}
                  className="h-9 font-mono-num text-xs"
                  placeholder="Bill in ₹"
                  value={rec.bill_inr ?? ''}
                  onChange={(e) => {
                    const val = e.target.value.trim()
                    handleUpdate(rec.id, { bill_inr: val === '' ? null : Number(val) })
                  }}
                />
              </div>

              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleRemove(rec.id)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5F7367] hover:bg-[#FEE2E2] hover:text-[#B91C1C] transition-colors cursor-pointer"
                  aria-label={`Remove ${rec.month_label}`}
                >
                  <Trash size={15} weight="regular" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
