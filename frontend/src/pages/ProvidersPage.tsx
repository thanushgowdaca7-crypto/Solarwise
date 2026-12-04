import { AppShell } from '../components/layout/AppShell'
import { LocalProvidersSection } from '../components/providers/LocalProvidersSection'
import { useAssessment } from '../context/useAssessment'
import { getAvailableProviderCities } from '../data/solarProviders'

export function ProvidersPage() {
  const { location } = useAssessment()
  const availableCities = getAvailableProviderCities()
  const initialCity = availableCities.some(
    (c) => c.toLowerCase() === location.city.toLowerCase(),
  )
    ? location.city
    : availableCities[0] || location.city

  return (
    <AppShell>
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#122019]">
          Local solar panel providers
        </h1>
        <p className="mt-1 text-sm text-[#415449]">
          Verified regional rooftop solar installers and EPC providers you can contact directly for quotes and site visits.
        </p>
      </div>

      <LocalProvidersSection city={initialCity} showCitySelector />
    </AppShell>
  )
}
