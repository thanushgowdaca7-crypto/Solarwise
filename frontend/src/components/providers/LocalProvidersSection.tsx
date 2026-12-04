import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowSquareOut,
  Buildings,
  Check,
  Copy,
  MapPin,
  Phone,
} from '@phosphor-icons/react'
import {
  getAvailableProviderCities,
  getProvidersByCity,
  type SolarProvider,
} from '../../data/solarProviders'
import { Card } from '../ui/Card'

interface LocalProvidersSectionProps {
  city: string
  showCitySelector?: boolean
}

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

function ProviderCard({ provider }: { provider: SolarProvider }) {
  const [copied, setCopied] = useState(false)

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(provider.phone)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable in some contexts; tel: link still works.
    }
  }

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F3EB] px-2.5 py-0.5 text-[11px] font-medium text-[#0F5A36]">
            <Buildings size={12} weight="regular" />
            {provider.category}
          </span>
        </div>

        <div>
          <h3 className="text-base font-semibold text-[#122019] leading-snug">
            {provider.name}
          </h3>
          <div className="mt-1.5 flex items-start gap-1.5 text-xs text-[#415449]">
            <MapPin size={14} weight="regular" className="text-[#0F5A36] shrink-0 mt-0.5" />
            <div>
              <div className="font-medium text-[#122019]">{provider.location}</div>
              {provider.address ? (
                <div className="text-[#5F7367] mt-0.5">{provider.address}</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-[#122019]/10">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={toTelHref(provider.phone)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0E2419] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#193B29] transition-colors whitespace-nowrap"
          >
            <Phone size={14} weight="regular" />
            Call {provider.phone}
          </a>
          <button
            type="button"
            onClick={handleCopyPhone}
            className="inline-flex items-center justify-center gap-1 rounded-full border border-[#122019]/15 bg-[#FEFBF3] px-3 py-2 text-xs font-medium text-[#122019] hover:bg-[#E7F3EB] transition-colors cursor-pointer"
            title="Copy phone number"
          >
            {copied ? (
              <>
                <Check size={13} weight="regular" className="text-[#0F5A36]" />
                Copied
              </>
            ) : (
              <>
                <Copy size={13} weight="regular" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5F7367]">
          <span>Source: {provider.sourceLabel}</span>
          {provider.websiteUrl || provider.sourceUrl ? (
            <a
              href={provider.websiteUrl ?? provider.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#0F5A36] hover:underline"
            >
              Website
              <ArrowSquareOut size={11} weight="regular" />
            </a>
          ) : null}
        </div>
      </div>
    </Card>
  )
}

export function LocalProvidersSection({
  city,
  showCitySelector = false,
}: LocalProvidersSectionProps) {
  const availableCities = getAvailableProviderCities()
  const [selectedCity, setSelectedCity] = useState(city)

  const activeCity = showCitySelector ? selectedCity : city
  const providers = getProvidersByCity(activeCity)

  return (
    <section aria-labelledby="local-providers-heading" className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="local-providers-heading" className="text-lg font-semibold text-[#122019]">
            Local solar panel providers in {activeCity}
          </h2>
          <p className="mt-0.5 text-xs text-[#415449]">
            Contact local rooftop solar installers directly for site inspection and a custom quotation.
          </p>
        </div>

        {showCitySelector && availableCities.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {availableCities.map((c) => {
              const isSelected = c.toLowerCase() === activeCity.toLowerCase()
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCity(c)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F5A36] text-white'
                      : 'border border-[#122019]/15 bg-[#FFFDF8] text-[#415449] hover:bg-[#E7F3EB]'
                  }`}
                >
                  {c}
                </button>
              )
            })}
          </div>
        ) : null}
      </div>

      {providers.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} />
          ))}
        </div>
      ) : (
        <Card tint className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[#415449]">
            <strong className="text-[#122019]">No local providers listed for {activeCity} yet.</strong>{' '}
            Directory currently available for: {availableCities.join(', ')}.
          </div>
          {!showCitySelector && availableCities.length > 0 ? (
            <Link
              to="/providers"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F5A36]/25 bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-medium text-[#0F5A36] hover:bg-[#E7F3EB] transition-colors shrink-0"
            >
              Browse available providers
              <ArrowRight size={13} weight="regular" />
            </Link>
          ) : null}
        </Card>
      )}
    </section>
  )
}
