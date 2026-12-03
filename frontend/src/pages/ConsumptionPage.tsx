import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FormField, SelectInput, TextInput } from '../components/ui/FormField'
import { PlaceholderBanner } from '../components/ui/PlaceholderBanner'
import { useAssessment } from '../context/useAssessment'
import type { ConnectionPhase } from '../types/solar'
import { formatINR } from '../utils/format'

export function ConsumptionPage() {
  const navigate = useNavigate()
  const {
    location,
    rooftop,
    consumption,
    setConsumption,
    rooftopCalculation,
    recalculateRooftop,
    syncDraftStep,
  } = useAssessment()
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    await syncDraftStep('consumption')
    await recalculateRooftop(true)
    setSaving(false)
    navigate('/assess/recommendations')
  }

  return (
    <AppShell currentStep={3}>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
          Electricity consumption
        </h1>
        <p className="text-sm text-[#43564B]">
          Enter your recent DISCOM bill and monthly kWh usage to compare your electrical demand against your rooftop’s theoretical solar capacity.
        </p>
      </div>

      <PlaceholderBanner message="Rooftop capacity comparison uses live PVGIS location yield and your entered usage; financial tariff ROI projections on the final screen remain placeholder previews." />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Card className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Average monthly bill (₹)"
                htmlFor="monthly-bill"
                helperText="Pre-solar utility bill amount."
              >
                <TextInput
                  id="monthly-bill"
                  type="number"
                  min={200}
                  max={500000}
                  className="font-mono-num"
                  value={consumption.monthly_bill_inr}
                  onChange={(e) =>
                    setConsumption({
                      ...consumption,
                      monthly_bill_inr: Number(e.target.value) || 0,
                    })
                  }
                  required
                />
              </FormField>

              <FormField
                label="Monthly consumption (kWh / units)"
                htmlFor="monthly-units"
                helperText="Printed as total billed units on bill."
              >
                <TextInput
                  id="monthly-units"
                  type="number"
                  min={30}
                  max={100000}
                  className="font-mono-num"
                  value={consumption.monthly_units_kwh}
                  onChange={(e) =>
                    setConsumption({
                      ...consumption,
                      monthly_units_kwh: Number(e.target.value) || 0,
                    })
                  }
                  required
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Effective tariff (₹ / kWh)" htmlFor="tariff-rate">
                <TextInput
                  id="tariff-rate"
                  type="number"
                  step="0.1"
                  min={1}
                  max={25}
                  className="font-mono-num"
                  value={consumption.tariff_per_kwh_inr}
                  onChange={(e) =>
                    setConsumption({
                      ...consumption,
                      tariff_per_kwh_inr: Number(e.target.value) || 0,
                    })
                  }
                  required
                />
              </FormField>

              <FormField
                label="Sanctioned load (kW)"
                htmlFor="sanctioned-load"
                helperText="Listed on meter header."
              >
                <TextInput
                  id="sanctioned-load"
                  type="number"
                  step="0.5"
                  min={1}
                  max={250}
                  className="font-mono-num"
                  value={consumption.sanctioned_load_kw}
                  onChange={(e) =>
                    setConsumption({
                      ...consumption,
                      sanctioned_load_kw: Number(e.target.value) || 0,
                    })
                  }
                  required
                />
              </FormField>

              <FormField label="Connection phase" htmlFor="connection-phase">
                <SelectInput
                  id="connection-phase"
                  value={consumption.connection_phase}
                  onChange={(e) =>
                    setConsumption({
                      ...consumption,
                      connection_phase: e.target.value as ConnectionPhase,
                    })
                  }
                >
                  <option value="single_phase">Single-phase (230 V)</option>
                  <option value="three_phase">Three-phase (415 V)</option>
                </SelectInput>
              </FormField>
            </div>

            <div className="rounded-lg border border-[#111C16]/10 bg-[#F6FAF7] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="daytime-share"
                  className="text-sm font-medium text-[#111C16]"
                >
                  Daytime electricity usage share (9 AM – 5 PM)
                </label>
                <span className="font-mono-num text-sm font-semibold text-[#0F3D26]">
                  {consumption.daytime_usage_share_pct}%
                </span>
              </div>
              <input
                id="daytime-share"
                type="range"
                min={10}
                max={95}
                value={consumption.daytime_usage_share_pct}
                onChange={(e) =>
                  setConsumption({
                    ...consumption,
                    daytime_usage_share_pct: Number(e.target.value),
                  })
                }
                className="w-full accent-[#0F3D26] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-[#5F7166]">
                <span>Mostly evening home loads (10%)</span>
                <span>Daytime clinic / shop loads (95%)</span>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#111C16] mb-2">
                Grid architecture preference
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setConsumption({ ...consumption, backup_required: false })}
                  className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                    !consumption.backup_required
                      ? 'border-[#0F3D26] bg-[#E8F5EC]'
                      : 'border-[#111C16]/12 bg-white hover:bg-[#F6FAF7]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#111C16]">
                    On-grid with net metering
                  </div>
                  <div className="text-xs text-[#5F7166] mt-0.5">
                    Lowest upfront cost, exports surplus daytime power to DISCOM.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setConsumption({ ...consumption, backup_required: true })}
                  className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                    consumption.backup_required
                      ? 'border-[#0F3D26] bg-[#E8F5EC]'
                      : 'border-[#111C16]/12 bg-white hover:bg-[#F6FAF7]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#111C16]">
                    Hybrid with battery backup
                  </div>
                  <div className="text-xs text-[#5F7166] mt-0.5">
                    Adds inverter backup for frequent power cuts.
                  </div>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#111C16]/10 flex flex-wrap items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => navigate('/assess/rooftop')}>
                <ArrowLeft size={16} weight="regular" />
                Back to rooftop
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'View recommendation'}
                <ArrowRight size={16} weight="regular" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Context rail comparing roof capacity vs consumption */}
        <div className="lg:col-span-4 space-y-4">
          <Card tint>
            <h2 className="text-sm font-semibold text-[#111C16]">
              Roof vs consumption check
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#43564B]">Site & DISCOM</dt>
                <dd className="font-medium text-[#111C16]">
                  {location.city} ({location.discom})
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#43564B]">Usable roof area</dt>
                <dd className="font-mono-num font-medium text-[#111C16]">
                  {rooftopCalculation
                    ? `${rooftopCalculation.usable_area_m2.toFixed(1)} m²`
                    : `${(rooftop.terrace_length_m * rooftop.terrace_width_m * 0.7).toFixed(1)} m²`}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#43564B]">Max roof capacity</dt>
                <dd className="font-mono-num font-semibold text-[#0F3D26]">
                  {rooftopCalculation
                    ? `${rooftopCalculation.theoretical_capacity_kw.toFixed(2)} kW (${rooftopCalculation.max_panels} panels)`
                    : 'Calculating...'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#43564B]">Consumption target</dt>
                <dd className="font-mono-num font-medium text-[#111C16]">
                  {rooftopCalculation
                    ? `${rooftopCalculation.consumption_comparison.consumption_target_kw.toFixed(2)} kW`
                    : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#43564B]">Monthly bill</dt>
                <dd className="font-mono-num font-medium text-[#111C16]">
                  {formatINR(consumption.monthly_bill_inr)}
                </dd>
              </div>
            </dl>
            {rooftopCalculation ? (
              <p className="mt-4 pt-3 border-t border-[#0F3D26]/15 text-xs text-[#43564B] leading-relaxed">
                {rooftopCalculation.consumption_comparison.comparison_summary}
              </p>
            ) : null}
          </Card>
        </div>
      </form>
    </AppShell>
  )
}
