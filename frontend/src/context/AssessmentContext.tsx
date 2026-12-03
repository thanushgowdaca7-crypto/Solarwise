import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  DEFAULT_CONSUMPTION,
  DEFAULT_LOCATION,
  DEFAULT_ROOFTOP,
} from '../data/placeholderData'
import type {
  AssessmentDetail,
  ConsumptionInput,
  LocationInput,
  PvgisTiltResponse,
  RooftopCalculationResult,
  RooftopInput,
} from '../types/solar'
import {
  calculateRooftop,
  createDraftAssessment,
  getPvgisTilt,
  updateDraftAssessment,
} from '../services/api'
import { AssessmentContext } from './assessmentStore'

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [title, setTitle] = useState<string>('Gokulam Residence Plan')
  const [location, setLocation] = useState<LocationInput>(DEFAULT_LOCATION)
  const [rooftop, setRooftop] = useState<RooftopInput>(DEFAULT_ROOFTOP)
  const [consumption, setConsumption] = useState<ConsumptionInput>(DEFAULT_CONSUMPTION)
  const [rooftopCalculation, setRooftopCalculation] =
    useState<RooftopCalculationResult | null>(null)
  const [pvgisEstimate, setPvgisEstimate] = useState<PvgisTiltResponse | null>(null)
  const [storageMode, setStorageMode] = useState<'supabase' | 'local_fallback' | null>(null)
  const [calculatingRooftop, setCalculatingRooftop] = useState(false)

  // Refresh PVGIS tilt preview whenever pinned coordinates change
  useEffect(() => {
    let active = true
    getPvgisTilt(location.latitude, location.longitude).then((res) => {
      if (active && res) setPvgisEstimate(res)
    })
    return () => {
      active = false
    }
  }, [location.latitude, location.longitude])

  // Debounced live rooftop calculation preview when location/rooftop/consumption inputs change
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(async () => {
      setCalculatingRooftop(true)
      const res = await calculateRooftop({
        assessment_id: activeId,
        location,
        rooftop,
        consumption,
        persist: false,
      })
      if (active && res) {
        setRooftopCalculation(res.calculation)
      }
      if (active) setCalculatingRooftop(false)
    }, 180)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [activeId, location, rooftop, consumption])

  const recalculateRooftop = useCallback(
    async (persist = true): Promise<RooftopCalculationResult | null> => {
      setCalculatingRooftop(true)
      const res = await calculateRooftop({
        assessment_id: activeId,
        location,
        rooftop,
        consumption,
        persist,
      })
      setCalculatingRooftop(false)
      if (res) {
        if (res.assessment_id) setActiveId(res.assessment_id)
        setStorageMode(res.storage_mode)
        setRooftopCalculation(res.calculation)
        return res.calculation
      }
      return null
    },
    [activeId, location, rooftop, consumption]
  )

  const startNewAssessment = () => {
    setActiveId(null)
    setTitle('New Rooftop Assessment')
    setLocation(DEFAULT_LOCATION)
    setRooftop(DEFAULT_ROOFTOP)
    setConsumption(DEFAULT_CONSUMPTION)
    setRooftopCalculation(null)
    setStorageMode(null)
  }

  const loadAssessment = (detail: AssessmentDetail) => {
    setActiveId(detail.id)
    setTitle(detail.title)
    setLocation(detail.location)
    setRooftop(detail.rooftop)
    setConsumption(detail.consumption)
    setRooftopCalculation(detail.rooftop_calculation ?? null)
  }

  const syncDraftStep = async (step: 'location' | 'rooftop' | 'consumption' | 'complete') => {
    if (!activeId) {
      const created = await createDraftAssessment({
        title: title.trim() || `${location.city} Solar Plan`,
        location,
        rooftop,
        consumption,
      })
      if (created) {
        setActiveId(created.id)
        if (created.rooftop_calculation) {
          setRooftopCalculation(created.rooftop_calculation)
        }
      }
      return
    }

    const updated = await updateDraftAssessment(activeId, {
      title,
      ...(step === 'location' ? { location } : {}),
      ...(step === 'rooftop' ? { rooftop } : {}),
      ...(step === 'consumption' ? { consumption } : {}),
      ...(step === 'complete' ? { location, rooftop, consumption, status: 'Completed' } : {}),
    })
    if (updated?.rooftop_calculation) {
      setRooftopCalculation(updated.rooftop_calculation)
    }
  }

  return (
    <AssessmentContext.Provider
      value={{
        activeId,
        title,
        location,
        rooftop,
        consumption,
        rooftopCalculation,
        pvgisEstimate,
        storageMode,
        calculatingRooftop,
        setTitle,
        setLocation,
        setRooftop,
        setConsumption,
        startNewAssessment,
        loadAssessment,
        recalculateRooftop,
        syncDraftStep,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  )
}
