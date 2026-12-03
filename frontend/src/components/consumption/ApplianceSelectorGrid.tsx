import {
  Check,
  Drop,
  Fan,
  Lightbulb,
  Snowflake,
  Television,
  Thermometer,
  WashingMachine,
  Wind,
} from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import type { ApplianceSelection } from '../../types/solar'
import { TextInput } from '../ui/FormField'

const APPLIANCE_ICONS: Record<string, ComponentType<{ size?: number; weight?: 'regular' | 'bold' }>> = {
  air_conditioner: Snowflake,
  refrigerator: Thermometer,
  fans: Fan,
  lights: Lightbulb,
  television: Television,
  water_pump: Drop,
  washing_machine: WashingMachine,
  air_cooler: Wind,
}

interface ApplianceSelectorGridProps {
  appliances: ApplianceSelection[]
  onChange: (updated: ApplianceSelection[]) => void
}

export function ApplianceSelectorGrid({
  appliances,
  onChange,
}: ApplianceSelectorGridProps) {
  const toggleAppliance = (key: string) => {
    onChange(
      appliances.map((item) =>
        item.key === key
          ? {
              ...item,
              selected: !item.selected,
              quantity: !item.selected && item.quantity === 0 ? 1 : item.quantity,
            }
          : item
      )
    )
  }

  const updateAppliance = (
    key: string,
    patch: Partial<Pick<ApplianceSelection, 'quantity' | 'daily_hours'>>
  ) => {
    onChange(
      appliances.map((item) => (item.key === key ? { ...item, ...patch } : item))
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {appliances.map((item) => {
        const Icon = APPLIANCE_ICONS[item.key] ?? Lightbulb
        const estKwh = Math.round(
          (item.quantity * item.wattage_w * item.daily_hours * 30) / 1000
        )

        return (
          <div
            key={item.key}
            className={`rounded-xl border p-4 transition-colors duration-150 ${
              item.selected
                ? 'border-[#0F5A36] bg-[#E7F3EB]/65'
                : 'border-[#122019]/12 bg-white hover:bg-[#FBF7EE]'
            }`}
          >
            <button
              type="button"
              onClick={() => toggleAppliance(item.key)}
              className="flex w-full items-start justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    item.selected
                      ? 'bg-[#0F5A36] text-white'
                      : 'bg-[#FBF7EE] text-[#415449] border border-[#122019]/10'
                  }`}
                >
                  <Icon size={16} weight="regular" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#122019]">
                    {item.name}
                  </div>
                  <div className="text-xs text-[#5F7367]">
                    {item.hint ?? `${item.wattage_w} W`}
                  </div>
                </div>
              </div>

              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                  item.selected
                    ? 'border-[#0F5A36] bg-[#0F5A36] text-white'
                    : 'border-[#122019]/20 bg-white text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check size={12} weight="bold" />
              </span>
            </button>

            {item.selected ? (
              <div className="mt-3.5 pt-3 border-t border-[#0F5A36]/12 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#415449]">
                      Quantity
                    </span>
                    <TextInput
                      type="number"
                      min={1}
                      max={50}
                      className="h-9 font-mono-num text-xs"
                      value={item.quantity}
                      onChange={(e) =>
                        updateAppliance(item.key, {
                          quantity: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#415449]">
                      Daily usage (hrs)
                    </span>
                    <TextInput
                      type="number"
                      step="0.5"
                      min={0.5}
                      max={24}
                      className="h-9 font-mono-num text-xs"
                      value={item.daily_hours}
                      onChange={(e) =>
                        updateAppliance(item.key, {
                          daily_hours: Math.max(
                            0.5,
                            Math.min(24, Number(e.target.value) || 0.5)
                          ),
                        })
                      }
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5F7367]">Est. monthly usage</span>
                  <span className="font-mono-num font-semibold text-[#0F5A36]">
                    {estKwh} kWh / mo
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
