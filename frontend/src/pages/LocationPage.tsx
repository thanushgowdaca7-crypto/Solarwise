import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, MapPin, SunDim } from '@phosphor-icons/react'
import { AppShell } from '../components/layout/AppShell'
import { LeafletLocationMap } from '../components/maps/LeafletLocationMap'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FormField, SelectInput, TextInput } from '../components/ui/FormField'
import { useAssessment } from '../context/useAssessment'
import { listReferenceCities } from '../services/api'
import type { ReferenceCity } from '../types/solar'

const DISCOM_OPTIONS = [
  'CESC Mysuru',
  'BESCOM',
  'MSEDCL',
  'JVVNL',
  'Torrent Power',
  'KSEB',
  'TGSPDCL',
  'TANGEDCO',
  'BSES Rajdhani',
  'Tata Power-DDL',
]

export function LocationPage() {
  const navigate = useNavigate()
  const { title, setTitle, location, setLocation, pvgisEstimate, syncDraftStep } =
    useAssessment()
  const [cities, setCities] = useState<ReferenceCity[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    listReferenceCities().then((items) => {
      if (active) setCities(items)
    })
    return () => {
      active = false
    }
  }, [])

  const handleCitySelect = (preset: ReferenceCity) => {
    setLocation({
      city: preset.city,
      state: preset.state,
      pincode: preset.pincode,
      address_label: preset.address_label,
      latitude: preset.latitude,
      longitude: preset.longitude,
      discom: preset.discom,
    })
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    await syncDraftStep('location')
    setSaving(false)
    navigate('/assess/rooftop')
  }

  return (
    <AppShell currentStep={1}>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#122019]">
          Select site location
        </h1>
        <p className="text-sm text-[#415449]">
          Pick an Indian city preset or click on OpenStreetMap to pin your rooftop coordinates and fetch PVGIS solar tilt parameters.
        </p>
      </div>

      {/* Quick Indian city presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#5F7367] mr-1">Quick cities:</span>
        {cities.map((preset) => {
          const active = preset.city === location.city
          return (
            <button
              key={preset.city}
              type="button"
              onClick={() => handleCitySelect(preset)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                active
                  ? 'border-[#0F5A36] bg-[#0F5A36] text-white'
                  : 'border-[#122019]/12 bg-white text-[#415449] hover:bg-[#E7F3EB] hover:text-[#122019]'
              }`}
            >
              <MapPin size={13} weight="regular" />
              {preset.city}
            </button>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Map Column */}
        <div className="lg:col-span-7 space-y-4">
          <Card padding="sm">
            <LeafletLocationMap
              latitude={location.latitude}
              longitude={location.longitude}
              onSelectCoordinates={(lat, lng) =>
                setLocation({ ...location, latitude: lat, longitude: lng })
              }
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#5F7367]">
              <span>Click anywhere on the map to update rooftop coordinates.</span>
              <span className="font-mono-num text-[#122019]">
                Lat {location.latitude.toFixed(4)} / Lng {location.longitude.toFixed(4)}
              </span>
            </div>
          </Card>

          {/* Connected PVGIS solar angle signal */}
          <Card tint padding="sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <SunDim size={18} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#122019]">
                    Location tilt & yield reference ({location.city})
                  </p>
                  <p className="text-xs text-[#415449]">
                    {pvgisEstimate
                      ? `Flat-roof PVGIS optimum: ${pvgisEstimate.optimal_tilt_deg}° ${pvgisEstimate.reference_orientation} (${pvgisEstimate.source === 'pvgis' ? 'PVGIS API' : 'Latitude model'})`
                      : 'Fetching PVGIS solar angle estimate for pinned coordinates...'}
                  </p>
                </div>
              </div>
              {pvgisEstimate ? (
                <div className="font-mono-num text-xs font-semibold text-[#0F5A36] bg-white border border-[#0F5A36]/15 rounded-lg px-3 py-1.5">
                  {pvgisEstimate.specific_yield_kwh_per_kwp.toFixed(0)} kWh/kWp/yr
                </div>
              ) : null}
            </div>
          </Card>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-5">
          <Card className="space-y-4">
            <FormField
              label="Assessment name"
              htmlFor="assessment-title"
              helperText="Used to identify this site on your dashboard."
            >
              <TextInput
                id="assessment-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </FormField>

            <FormField label="Locality or street address" htmlFor="address-label">
              <TextInput
                id="address-label"
                value={location.address_label}
                onChange={(e) => setLocation({ ...location, address_label: e.target.value })}
                required
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="City" htmlFor="city-input">
                <TextInput
                  id="city-input"
                  value={location.city}
                  onChange={(e) => setLocation({ ...location, city: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="State" htmlFor="state-input">
                <TextInput
                  id="state-input"
                  value={location.state}
                  onChange={(e) => setLocation({ ...location, state: e.target.value })}
                  required
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="PIN code" htmlFor="pincode-input">
                <TextInput
                  id="pincode-input"
                  value={location.pincode}
                  maxLength={6}
                  className="font-mono-num"
                  onChange={(e) => setLocation({ ...location, pincode: e.target.value })}
                  required
                />
              </FormField>

              <FormField
                label="Electricity DISCOM"
                htmlFor="discom-select"
                helperText="Utility serving this meter."
              >
                <SelectInput
                  id="discom-select"
                  value={location.discom}
                  onChange={(e) => setLocation({ ...location, discom: e.target.value })}
                >
                  {DISCOM_OPTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
            </div>

            <div className="pt-3 border-t border-[#122019]/10 flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="ghost"
                size="md"
                onClick={() => navigate('/dashboard')}
              >
                <ArrowLeft size={16} weight="regular" />
                Back to dashboard
              </Button>
              <Button type="submit" size="md" disabled={saving}>
                {saving ? 'Saving...' : 'Continue to rooftop'}
                <ArrowRight size={16} weight="regular" />
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </AppShell>
  )
}
