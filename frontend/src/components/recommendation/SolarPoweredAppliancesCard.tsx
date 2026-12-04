import {
  Fan,
  Laptop,
  Lightbulb,
  Lightning,
  Snowflake,
  Television,
  WifiHigh,
} from '@phosphor-icons/react'
import { Card } from '../ui/Card'
import { formatIndianNumber } from '../../utils/format'

interface SolarPoweredAppliancesCardProps {
  installedKw: number
  annualGenerationKwh: number
  monthlyGenerationKwh: number
}

interface ApplianceSpec {
  key: string
  name: string
  wattageW: number
  typicalHoursPerDay: number
  dailyKwhPerUnit: number
  note: string
  icon: typeof Lightbulb
}

const LIGHT_APPLIANCE_SPECS: ApplianceSpec[] = [
  {
    key: 'led-bulb',
    name: 'LED Bulbs',
    wattageW: 9,
    typicalHoursPerDay: 6,
    dailyKwhPerUnit: (9 * 6) / 1000,
    note: '9 W · 6 hrs/day',
    icon: Lightbulb,
  },
  {
    key: 'ceiling-fan',
    name: 'Ceiling Fans',
    wattageW: 75,
    typicalHoursPerDay: 8,
    dailyKwhPerUnit: (75 * 8) / 1000,
    note: '75 W · 8 hrs/day',
    icon: Fan,
  },
  {
    key: 'wifi-router',
    name: 'Wi-Fi Routers',
    wattageW: 12,
    typicalHoursPerDay: 24,
    dailyKwhPerUnit: (12 * 24) / 1000,
    note: '12 W · 24 hrs/day',
    icon: WifiHigh,
  },
  {
    key: 'led-tv',
    name: 'LED TVs',
    wattageW: 100,
    typicalHoursPerDay: 4,
    dailyKwhPerUnit: (100 * 4) / 1000,
    note: '100 W · 4 hrs/day',
    icon: Television,
  },
  {
    key: 'laptop',
    name: 'Laptops',
    wattageW: 65,
    typicalHoursPerDay: 6,
    dailyKwhPerUnit: (65 * 6) / 1000,
    note: '65 W · 6 hrs/day',
    icon: Laptop,
  },
  {
    key: 'fridge',
    name: 'Refrigerators',
    wattageW: 150,
    typicalHoursPerDay: 8,
    dailyKwhPerUnit: 1.2,
    note: '150 W · ~1.2 kWh/day',
    icon: Snowflake,
  },
]

export function SolarPoweredAppliancesCard({
  installedKw,
  annualGenerationKwh,
  monthlyGenerationKwh,
}: SolarPoweredAppliancesCardProps) {
  const dailyGenerationKwh = Math.max(0, annualGenerationKwh / 365)
  // Typical daytime peak power after ~22% real-world derate (inverter/temperature/wiring)
  const daytimeOutputWatts = Math.round(installedKw * 1000 * 0.78)

  return (
    <Card className="space-y-4 border-[#0F5A36]/20 bg-[#FFFDF8]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F3EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5A36]">
            <Lightning size={12} weight="regular" />
            Solar Power Equivalency
          </div>
          <h2 className="text-lg font-semibold text-[#122019]">
            What your {installedKw.toFixed(2)} kW solar system can solely run
          </h2>
          <p className="text-xs text-[#415449]">
            Based on your estimated{' '}
            <strong className="text-[#122019]">
              {dailyGenerationKwh.toFixed(1)} kWh/day
            </strong>{' '}
            ({formatIndianNumber(monthlyGenerationKwh)} kWh/month) solar generation and ~
            <strong className="text-[#122019]">
              {formatIndianNumber(daytimeOutputWatts)} W
            </strong>{' '}
            daytime output.
          </p>
        </div>

        <div className="rounded-xl bg-[#0E2419] px-4 py-2.5 text-white shrink-0">
          <div className="text-[11px] text-[#CDE6D6]">Daily solar energy</div>
          <div className="text-lg font-semibold tabular-nums">
            {dailyGenerationKwh.toFixed(1)} kWh / day
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LIGHT_APPLIANCE_SPECS.map((spec) => {
          const Icon = spec.icon
          const maxUnitsDaily = Math.floor(dailyGenerationKwh / spec.dailyKwhPerUnit)
          const maxSimultaneousDaytime = Math.floor(daytimeOutputWatts / spec.wattageW)

          return (
            <div
              key={spec.key}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#122019]/10 bg-[#FBF7EE] p-3.5 transition-colors hover:border-[#0F5A36]/30"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E7F3EB] text-[#0F5A36]">
                  <Icon size={18} weight="regular" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#122019]">
                    {spec.name}
                  </div>
                  <div className="text-[11px] text-[#5F7367]">{spec.note}</div>
                  <div className="mt-1 text-[11px] text-[#415449]">
                    Up to {formatIndianNumber(maxSimultaneousDaytime)} at once in peak sun
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-xl font-semibold tabular-nums text-[#0F5A36]">
                  {formatIndianNumber(maxUnitsDaily)}
                </div>
                <div className="text-[10px] font-medium text-[#5F7367]">
                  units / day
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-[11px] text-[#5F7367] leading-relaxed">
        Each card shows how many units of that single appliance your daily solar generation can solely power on its own. In a typical home, multiple appliances share this {dailyGenerationKwh.toFixed(1)} kWh/day solar budget together.
      </p>
    </Card>
  )
}
