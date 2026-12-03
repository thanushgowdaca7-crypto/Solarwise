import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Buildings,
  HouseLine,
  Info,
  Plug,
  Receipt,
  UploadSimple,
  X,
} from '@phosphor-icons/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ApplianceSelectorGrid } from '../components/consumption/ApplianceSelectorGrid'
import { MonthlyRecordsEditor } from '../components/consumption/MonthlyRecordsEditor'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FormField, SelectInput, TextInput } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { useAssessment } from '../context/useAssessment'
import type {
  ConnectionPhase,
  ConsumerType,
  SeasonalVariation,
} from '../types/solar'
import { formatINR, formatIndianNumber } from '../utils/format'

const SEASONAL_OPTIONS: Array<{ value: SeasonalVariation; label: string }> = [
  { value: 'steady', label: 'Steady year-round' },
  { value: 'summer_peak', label: 'Higher in summer (Mar – Jun)' },
  { value: 'monsoon_dip', label: 'Lower during monsoon (Jun – Sep)' },
  { value: 'winter_peak', label: 'Higher in winter (Nov – Jan)' },
]

export function ConsumptionPage() {
  const navigate = useNavigate()
  const {
    location,
    consumption,
    setConsumption,
    consumptionCalculation,
    rooftopCalculation,
    recalculateRooftop,
    syncDraftStep,
  } = useAssessment()

  const [saving, setSaving] = useState(false)

  const handleConsumerTypeChange = (type: ConsumerType) => {
    setConsumption({
      ...consumption,
      consumer_type: type,
      tariff_per_kwh_inr:
        consumption.tariff_supplied
          ? consumption.tariff_per_kwh_inr
          : type === 'residential'
          ? 8.0
          : 11.5,
    })
  }

  const handleBillFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setConsumption({
      ...consumption,
      uploaded_bill_name: `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`,
    })
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    await syncDraftStep('consumption')
    await recalculateRooftop(true)
    setSaving(false)
    navigate('/assess/recommendations')
  }

  const calc = consumptionCalculation

  return (
    <AppShell currentStep={3}>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111C16]">
          Electricity consumption
        </h1>
        <p className="text-sm text-[#43564B]">
          Enter details from your electricity bill or estimate monthly usage from your household or business appliances.
        </p>
      </div>

      {/* Two-Option Mode Switcher */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setConsumption({ ...consumption, input_mode: 'bill' })}
          className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
            consumption.input_mode === 'bill'
              ? 'border-[#0F3D26] bg-[#E8F5EC]'
              : 'border-[#111C16]/12 bg-white hover:bg-[#F6FAF7]'
          }`}
        >
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              consumption.input_mode === 'bill'
                ? 'bg-[#0F3D26] text-white'
                : 'bg-[#F6FAF7] text-[#0F3D26] border border-[#111C16]/10'
            }`}
          >
            <Receipt size={20} weight="regular" />
          </span>
          <div>
            <div className="text-sm font-semibold text-[#111C16]">
              Option 1: Enter electricity bill details
            </div>
            <p className="mt-1 text-xs text-[#43564B] leading-relaxed">
              Use actual kWh units from your DISCOM bill, add multiple months, or enter your bill amount.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setConsumption({ ...consumption, input_mode: 'appliances' })}
          className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
            consumption.input_mode === 'appliances'
              ? 'border-[#0F3D26] bg-[#E8F5EC]'
              : 'border-[#111C16]/12 bg-white hover:bg-[#F6FAF7]'
          }`}
        >
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              consumption.input_mode === 'appliances'
                ? 'bg-[#0F3D26] text-white'
                : 'bg-[#F6FAF7] text-[#0F3D26] border border-[#111C16]/10'
            }`}
          >
            <Plug size={20} weight="regular" />
          </span>
          <div>
            <div className="text-sm font-semibold text-[#111C16]">
              Option 2: Estimate using appliances
            </div>
            <p className="mt-1 text-xs text-[#43564B] leading-relaxed">
              Select everyday appliances like AC, fridge, fans, and lights with quantity and daily hours.
            </p>
          </div>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Input Form Column */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-5">
            {/* Consumer type: Residential or Commercial */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-medium text-[#111C16] mb-2">
                  Consumer type
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleConsumerTypeChange('residential')}
                    className={`flex items-center justify-center gap-1.5 h-10 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                      consumption.consumer_type === 'residential'
                        ? 'border-[#0F3D26] bg-[#0F3D26] text-white'
                        : 'border-[#111C16]/15 bg-white text-[#43564B] hover:bg-[#E8F5EC]'
                    }`}
                  >
                    <HouseLine size={16} weight="regular" />
                    Residential
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConsumerTypeChange('commercial')}
                    className={`flex items-center justify-center gap-1.5 h-10 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                      consumption.consumer_type === 'commercial'
                        ? 'border-[#0F3D26] bg-[#0F3D26] text-white'
                        : 'border-[#111C16]/15 bg-white text-[#43564B] hover:bg-[#E8F5EC]'
                    }`}
                  >
                    <Buildings size={16} weight="regular" />
                    Commercial
                  </button>
                </div>
              </div>

              <FormField
                label="Seasonal variation (optional)"
                htmlFor="seasonal-variation"
                helperText="Adjusts the monthly usage profile."
              >
                <SelectInput
                  id="seasonal-variation"
                  value={consumption.seasonal_variation}
                  onChange={(e) =>
                    setConsumption({
                      ...consumption,
                      seasonal_variation: e.target.value as SeasonalVariation,
                    })
                  }
                >
                  {SEASONAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
            </div>

            {consumption.input_mode === 'bill' ? (
              <div className="space-y-5">
                {/* Explicit units vs bill-only choice */}
                <div className="rounded-xl border border-[#111C16]/10 bg-[#F6FAF7] p-4 space-y-3">
                  <span className="block text-sm font-medium text-[#111C16]">
                    Do you know your monthly electricity units (kWh)?
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setConsumption({
                          ...consumption,
                          bill_knows_units: true,
                          monthly_units_kwh:
                            consumption.monthly_units_kwh > 0
                              ? consumption.monthly_units_kwh
                              : 500,
                        })
                      }
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        consumption.bill_knows_units
                          ? 'border-[#0F3D26] bg-white text-[#0F3D26]'
                          : 'border-[#111C16]/10 bg-transparent text-[#43564B] hover:bg-white'
                      }`}
                    >
                      Yes, I have kWh units from my bill
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConsumption({
                          ...consumption,
                          bill_knows_units: false,
                        })
                      }
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        !consumption.bill_knows_units
                          ? 'border-[#0F3D26] bg-white text-[#0F3D26]'
                          : 'border-[#111C16]/10 bg-transparent text-[#43564B] hover:bg-white'
                      }`}
                    >
                      I only know my bill amount (₹)
                    </button>
                  </div>
                </div>

                {/* Single-month / Average Inputs */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {consumption.bill_knows_units ? (
                    <FormField
                      label="Average monthly units (kWh)"
                      htmlFor="monthly-units"
                      helperText="Primary historical usage printed on your bill."
                    >
                      <TextInput
                        id="monthly-units"
                        type="number"
                        min={1}
                        max={100000}
                        className="font-mono-num"
                        value={consumption.monthly_units_kwh}
                        onChange={(e) =>
                          setConsumption({
                            ...consumption,
                            monthly_units_kwh: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        required
                      />
                    </FormField>
                  ) : null}

                  <FormField
                    label="Average monthly bill amount (₹)"
                    htmlFor="monthly-bill"
                    helperText="Total monthly amount paid to your DISCOM."
                  >
                    <TextInput
                      id="monthly-bill"
                      type="number"
                      min={100}
                      max={500000}
                      className="font-mono-num"
                      value={consumption.monthly_bill_inr}
                      onChange={(e) =>
                        setConsumption({
                          ...consumption,
                          monthly_bill_inr: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      required
                    />
                  </FormField>
                </div>

                {/* Tariff disclosure when user only knows bill amount */}
                {!consumption.bill_knows_units ? (
                  <div className="rounded-xl border border-[#111C16]/12 bg-white p-4 space-y-3">
                    <label className="flex items-center gap-2.5 text-sm font-medium text-[#111C16] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consumption.tariff_supplied}
                        onChange={(e) =>
                          setConsumption({
                            ...consumption,
                            tariff_supplied: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#0F3D26] rounded"
                      />
                      I know my electricity tariff (₹ per kWh)
                    </label>

                    {consumption.tariff_supplied ? (
                      <FormField
                        label="Tariff rate (₹ / kWh)"
                        htmlFor="tariff-rate-bill-only"
                        helperText="Used to convert your ₹ bill into estimated kWh units."
                      >
                        <TextInput
                          id="tariff-rate-bill-only"
                          type="number"
                          step="0.1"
                          min={1}
                          max={25}
                          className="font-mono-num"
                          value={consumption.tariff_per_kwh_inr}
                          onChange={(e) =>
                            setConsumption({
                              ...consumption,
                              tariff_per_kwh_inr: Number(e.target.value) || 1,
                            })
                          }
                        />
                      </FormField>
                    ) : (
                      <div className="flex items-start gap-2 rounded-lg bg-[#E8F5EC] p-3 text-xs text-[#111C16]">
                        <Info size={15} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                        <span>
                          Without kWh units or tariff information, monthly electricity units are marked as an estimate using an indicative {consumption.consumer_type} tariff until tariff details are supplied.
                        </span>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Multiple Monthly Records */}
                <MonthlyRecordsEditor
                  records={consumption.monthly_records}
                  billKnowsUnits={consumption.bill_knows_units}
                  onChange={(monthly_records) =>
                    setConsumption({ ...consumption, monthly_records })
                  }
                />

                {/* Optional Bill Upload (Future OCR enhancement, no OCR yet) */}
                <div className="rounded-xl border border-dashed border-[#111C16]/20 bg-[#F6FAF7] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#111C16]">
                      <UploadSimple size={16} weight="regular" className="text-[#0F3D26]" />
                      Upload electricity bill (optional future enhancement)
                    </div>
                    <label className="inline-flex h-8 items-center rounded-lg border border-[#111C16]/15 bg-white px-3 text-xs font-medium text-[#111C16] hover:bg-[#E8F5EC] cursor-pointer transition-colors">
                      Choose file
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={handleBillFileSelect}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  {consumption.uploaded_bill_name ? (
                    <div className="flex items-center justify-between rounded-lg bg-white border border-[#111C16]/10 px-3 py-2 text-xs">
                      <span className="font-mono-num text-[#0F3D26] truncate">
                        Attached: {consumption.uploaded_bill_name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setConsumption({ ...consumption, uploaded_bill_name: null })
                        }
                        className="text-[#5F7166] hover:text-[#111C16] cursor-pointer"
                        aria-label="Remove uploaded bill"
                      >
                        <X size={14} weight="regular" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-[#5F7166]">
                      Attach a PDF or photo of your bill for reference. Automatic OCR bill reading is planned as a future enhancement.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* Option 2: Estimate using appliances */
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#111C16]">
                      Select appliances used on this meter
                    </h2>
                    <p className="text-xs text-[#5F7166]">
                      Click any appliance card to set quantity and daily running hours.
                    </p>
                  </div>
                </div>

                <ApplianceSelectorGrid
                  appliances={consumption.appliances}
                  onChange={(appliances) => setConsumption({ ...consumption, appliances })}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
                  <FormField
                    label="Reference tariff for bill estimate (₹ / kWh)"
                    htmlFor="appliance-tariff"
                    helperText="Used to estimate average monthly bill from kWh."
                  >
                    <TextInput
                      id="appliance-tariff"
                      type="number"
                      step="0.1"
                      min={1}
                      max={25}
                      className="font-mono-num"
                      value={consumption.tariff_per_kwh_inr}
                      onChange={(e) =>
                        setConsumption({
                          ...consumption,
                          tariff_supplied: true,
                          tariff_per_kwh_inr: Number(e.target.value) || 8.0,
                        })
                      }
                    />
                  </FormField>
                </div>
              </div>
            )}

            {/* Connection & Load Parameters */}
            <div className="pt-4 border-t border-[#111C16]/10 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  label="Sanctioned load (kW)"
                  htmlFor="sanctioned-load"
                  helperText="Printed on your DISCOM bill header."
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
                        sanctioned_load_kw: Number(e.target.value) || 1,
                      })
                    }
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

              <div className="rounded-lg border border-[#111C16]/10 bg-[#F6FAF7] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="daytime-share"
                    className="text-xs font-medium text-[#111C16]"
                  >
                    Daytime usage share (9 AM – 5 PM)
                  </label>
                  <span className="font-mono-num text-xs font-semibold text-[#0F3D26]">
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
              </div>
            </div>

            <div className="pt-3 border-t border-[#111C16]/10 flex flex-wrap items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => navigate('/assess/rooftop')}>
                <ArrowLeft size={16} weight="regular" />
                Back to rooftop
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save & view recommendation'}
                <ArrowRight size={16} weight="regular" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Live Output Display Column */}
        <div className="lg:col-span-5 space-y-6">
          {calc ? (
            <>
              {/* Monthly Consumption & Average Monthly Bill */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <StatCard
                  label="Monthly electricity consumption"
                  value={`${formatIndianNumber(calc.monthly_kwh)} kWh`}
                  context={`${formatIndianNumber(calc.annual_kwh)} kWh / year · ${calc.consumption_status_label}`}
                  highlight
                />
                <StatCard
                  label="Average monthly bill"
                  value={formatINR(calc.average_monthly_bill_inr)}
                  context={`Effective rate ₹${calc.effective_tariff_inr_per_kwh.toFixed(1)} / kWh`}
                />
              </div>

              {/* Status explanation (Actual vs Estimate) */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[#0F3D26]/15 bg-[#E8F5EC] px-4 py-3 text-xs text-[#111C16]">
                <Info size={16} weight="regular" className="text-[#0F3D26] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-semibold">{calc.consumption_status_label}</div>
                  <p className="text-[#43564B] leading-relaxed">{calc.status_note}</p>
                </div>
              </div>

              {/* Simple Consumption Graph */}
              <Card>
                <div className="mb-3">
                  <h2 className="text-base font-semibold text-[#111C16]">
                    Monthly consumption profile (kWh)
                  </h2>
                  <p className="text-xs text-[#5F7166]">
                    {consumption.input_mode === 'bill' && consumption.monthly_records.length >= 2
                      ? 'Based on your entered monthly bill records'
                      : '12-month profile reflecting your seasonal variation setting'}
                  </p>
                </div>
                <div className="h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={calc.monthly_chart}
                      margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4ECE6" />
                      <XAxis
                        dataKey="month"
                        tick={{ fill: '#5F7166', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={{ stroke: '#D7E2DA' }}
                        tickLine={false}
                      />
                      <YAxis
                        width={42}
                        tick={{ fill: '#5F7166', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(val) => [`${val} kWh`, 'Usage']}
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: 'rgba(17, 28, 22, 0.12)',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar
                        dataKey="kwh"
                        fill={calc.is_estimated ? '#4FA36C' : '#0F3D26'}
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Appliance-wise Energy Contribution (Option 2) */}
              {consumption.input_mode === 'appliances' ? (
                <Card>
                  <h2 className="text-base font-semibold text-[#111C16] mb-3">
                    Appliance-wise energy contribution
                  </h2>
                  {calc.appliance_breakdown.length > 0 ? (
                    <div className="space-y-3">
                      {calc.appliance_breakdown.map((row) => (
                        <div key={row.key} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-[#111C16]">
                              {row.name} ({row.quantity} × {row.daily_hours}h)
                            </span>
                            <span className="font-mono-num text-[#43564B]">
                              {row.monthly_kwh} kWh ({row.share_pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#E8F5EC] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0F3D26]"
                              style={{ width: `${row.share_pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#5F7166]">
                      Select one or more appliance cards on the left to view energy contribution.
                    </p>
                  )}
                </Card>
              ) : null}

              {/* Connected Rooftop vs Consumption Check */}
              <Card tint>
                <h2 className="text-sm font-semibold text-[#111C16]">
                  Roof vs consumption check
                </h2>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#43564B]">Site & DISCOM</dt>
                    <dd className="font-medium text-[#111C16]">
                      {location.city} ({location.discom})
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#43564B]">Max roof capacity</dt>
                    <dd className="font-mono-num font-semibold text-[#0F3D26]">
                      {rooftopCalculation
                        ? `${rooftopCalculation.theoretical_capacity_kw.toFixed(2)} kW (${rooftopCalculation.max_panels} panels)`
                        : 'Calculating...'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#43564B]">Demand target</dt>
                    <dd className="font-mono-num font-medium text-[#111C16]">
                      {rooftopCalculation
                        ? `${rooftopCalculation.consumption_comparison.consumption_target_kw.toFixed(2)} kW`
                        : '—'}
                    </dd>
                  </div>
                </dl>
                {rooftopCalculation ? (
                  <p className="mt-3 pt-2.5 border-t border-[#0F3D26]/12 text-xs text-[#43564B] leading-relaxed">
                    {rooftopCalculation.consumption_comparison.comparison_summary}
                  </p>
                ) : null}
              </Card>
            </>
          ) : (
            <Card>
              <div className="py-12 text-center text-sm text-[#5F7166]">
                Calculating electricity consumption summary...
              </div>
            </Card>
          )}
        </div>
      </form>
    </AppShell>
  )
}
