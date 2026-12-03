import type {
  AssessmentDetail,
  AssessmentSummary,
  BackendHealth,
  ConsumptionCalculateResponse,
  ConsumptionInput,
  FinancialCalculationResult,
  FinancialPayload,
  LocationInput,
  PvgisTiltResponse,
  RecommendationCalculationResult,
  RecommendationPayload,
  ReferenceCity,
  RooftopCalculateResponse,
  RooftopInput,
} from '../types/solar'
import {
  FALLBACK_ASSESSMENTS,
  FALLBACK_FINANCIAL,
  FALLBACK_RECOMMENDATION,
  FALLBACK_REFERENCE_CITIES,
} from '../data/placeholderData'

const API_BASE = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
  : '/api'

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })
  if (!response.ok) {
    throw new Error(`API ${response.status}`)
  }
  return response.json() as Promise<T>
}

export async function getBackendHealth(): Promise<BackendHealth | null> {
  try {
    return await fetchJson<BackendHealth>('/health')
  } catch {
    return null
  }
}

export async function listAssessments(): Promise<AssessmentSummary[]> {
  try {
    return await fetchJson<AssessmentSummary[]>('/assessments')
  } catch {
    return FALLBACK_ASSESSMENTS
  }
}

export async function getAssessmentDetail(id: string): Promise<AssessmentDetail | null> {
  try {
    return await fetchJson<AssessmentDetail>(`/assessments/${id}`)
  } catch {
    return null
  }
}

export async function createDraftAssessment(payload: {
  title: string
  location: LocationInput
  rooftop?: RooftopInput
  consumption?: ConsumptionInput
}): Promise<AssessmentDetail | null> {
  try {
    return await fetchJson<AssessmentDetail>('/assessments', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    return null
  }
}

export async function updateDraftAssessment(
  id: string,
  payload: Partial<{
    title: string
    location: LocationInput
    rooftop: RooftopInput
    consumption: ConsumptionInput
    status: 'Draft' | 'Completed'
  }>
): Promise<AssessmentDetail | null> {
  try {
    return await fetchJson<AssessmentDetail>(`/assessments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  } catch {
    return null
  }
}

export async function getPvgisTilt(
  latitude: number,
  longitude: number
): Promise<PvgisTiltResponse | null> {
  try {
    return await fetchJson<PvgisTiltResponse>(
      `/rooftop/pvgis-tilt?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`
    )
  } catch {
    return null
  }
}

export async function calculateRooftop(payload: {
  assessment_id?: string | null
  location: LocationInput
  rooftop: RooftopInput
  consumption?: ConsumptionInput
  persist: boolean
}): Promise<RooftopCalculateResponse | null> {
  try {
    return await fetchJson<RooftopCalculateResponse>('/rooftop/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    return null
  }
}

export async function calculateConsumption(payload: {
  assessment_id?: string | null
  consumption: ConsumptionInput
  persist: boolean
}): Promise<ConsumptionCalculateResponse | null> {
  try {
    return await fetchJson<ConsumptionCalculateResponse>('/consumption/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    return null
  }
}

export async function calculateSolarRecommendation(payload: {
  assessment_id?: string | null
  location: LocationInput
  rooftop: RooftopInput
  consumption: ConsumptionInput
}): Promise<RecommendationCalculationResult | null> {
  try {
    return await fetchJson<RecommendationCalculationResult>('/recommendations/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    return null
  }
}

export async function calculateFinancialAnalysis(payload: {
  location: LocationInput
  rooftop: RooftopInput
  consumption: ConsumptionInput
  installer_quote_inr?: number | null
}): Promise<FinancialCalculationResult | null> {
  try {
    return await fetchJson<FinancialCalculationResult>('/financial/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    return null
  }
}

export async function listReferenceCities(): Promise<ReferenceCity[]> {
  try {
    const data = await fetchJson<{ cities: ReferenceCity[] }>('/reference/cities')
    return data.cities
  } catch {
    return FALLBACK_REFERENCE_CITIES
  }
}

export async function getPlaceholderRecommendation(): Promise<RecommendationPayload> {
  try {
    return await fetchJson<RecommendationPayload>('/recommendations/placeholder')
  } catch {
    return FALLBACK_RECOMMENDATION
  }
}

export async function getPlaceholderFinancial(): Promise<FinancialPayload> {
  try {
    return await fetchJson<FinancialPayload>('/financial/placeholder')
  } catch {
    return FALLBACK_FINANCIAL
  }
}
