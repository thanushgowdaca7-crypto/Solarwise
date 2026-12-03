import { createContext } from 'react'
import type {
  AssessmentDetail,
  ConsumptionInput,
  LocationInput,
  PvgisTiltResponse,
  RooftopCalculationResult,
  RooftopInput,
} from '../types/solar'

export interface AssessmentContextValue {
  activeId: string | null
  title: string
  location: LocationInput
  rooftop: RooftopInput
  consumption: ConsumptionInput
  rooftopCalculation: RooftopCalculationResult | null
  pvgisEstimate: PvgisTiltResponse | null
  storageMode: 'supabase' | 'local_fallback' | null
  calculatingRooftop: boolean
  setTitle: (title: string) => void
  setLocation: (location: LocationInput) => void
  setRooftop: (rooftop: RooftopInput) => void
  setConsumption: (consumption: ConsumptionInput) => void
  startNewAssessment: () => void
  loadAssessment: (detail: AssessmentDetail) => void
  recalculateRooftop: (persist?: boolean) => Promise<RooftopCalculationResult | null>
  syncDraftStep: (step: 'location' | 'rooftop' | 'consumption' | 'complete') => Promise<void>
}

export const AssessmentContext = createContext<AssessmentContextValue | null>(null)
