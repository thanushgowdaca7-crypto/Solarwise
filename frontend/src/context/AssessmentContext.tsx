import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  DEFAULT_APPLIANCES,
  DEFAULT_CONSUMPTION,
  DEFAULT_LOCATION,
  DEFAULT_ROOFTOP,
} from '../data/placeholderData'
import type {
  AssessmentDetail,
  ConsumptionCalculationResult,
  ConsumptionInput,
  LocationInput,
  PvgisTiltResponse,
  RecommendationCalculationResult,
  RooftopCalculationResult,
  RooftopInput,
} from '../types/solar'
import {
  calculateConsumption,
  calculateRooftop,
  calculateSolarRecommendation,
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
  const [consumptionCalculation, setConsumptionCalculation] =
    useState<ConsumptionCalculationResult | null>(null)
  const [rooftopCalculation, setRooftopCalculation] =
    useState<RooftopCalculationResult | null>(null)
  const [recommendationResult, setRecommendationResult] =
    useState<RecommendationCalculationResult | null>(null)
  const [pvgisEstimate, setPvgisEstimate] = useState<PvgisTiltResponse | null>(null)
  const [storageMode, setStorageMode] = useState<'supabase' | 'local_fallback' | null>(null)
  const [calculatingRooftop, setCalculatingRooftop] = useState(false)
  const calcSeqRef = useRef(0)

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

  // Debounced live consumption calculation + synced rooftop comparison
  useEffect(() => {
    let active = true
    const seq = ++calcSeqRef.current
    const timer = window.setTimeout(async () => {
      setCalculatingRooftop(true)

      const consRes = await calculateConsumption({
        assessment_id: activeId,
        consumption,
        persist: false,
      })

      const effectiveConsumption: ConsumptionInput = consRes
        ? {
            ...consumption,
            monthly_units_kwh: consRes.resolved_monthly_units_kwh,
            monthly_bill_inr: consRes.resolved_monthly_bill_inr,
            tariff_per_kwh_inr: consRes.calculation.effective_tariff_inr_per_kwh,
          }
        : consumption

      if (active && seq === calcSeqRef.current && consRes) {
        setConsumptionCalculation(consRes.calculation)
      }

      const [roofRes, recRes] = await Promise.all([
        calculateRooftop({
          assessment_id: activeId,
          location,
          rooftop,
          consumption: effectiveConsumption,
          persist: false,
        }),
        calculateSolarRecommendation({
          assessment_id: activeId,
          location,
          rooftop,
          consumption: effectiveConsumption,
        }),
      ])

      if (active && seq === calcSeqRef.current) {
        if (roofRes) setRooftopCalculation(roofRes.calculation)
        if (recRes) setRecommendationResult(recRes)
        setCalculatingRooftop(false)
      }
    }, 150)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [activeId, location, rooftop, consumption])

  const recalculateRooftop = useCallback(
    async (persist = true): Promise<RooftopCalculationResult | null> => {
      setCalculatingRooftop(true)
      const consRes = await calculateConsumption({
        assessment_id: activeId,
        consumption,
        persist,
      })
      const effectiveConsumption: ConsumptionInput = consRes
        ? {
            ...consumption,
            monthly_units_kwh: consRes.resolved_monthly_units_kwh,
            monthly_bill_inr: consRes.resolved_monthly_bill_inr,
            tariff_per_kwh_inr: consRes.calculation.effective_tariff_inr_per_kwh,
          }
        : consumption

      if (consRes) {
        setConsumptionCalculation(consRes.calculation)
      }

      const res = await calculateRooftop({
        assessment_id: activeId,
        location,
        rooftop,
        consumption: effectiveConsumption,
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
    setConsumptionCalculation(null)
    setRooftopCalculation(null)
    setRecommendationResult(null)
    setStorageMode(null)
  }

  const loadAssessment = (detail: AssessmentDetail) => {
    setActiveId(detail.id)
    setTitle(detail.title)
    setLocation(detail.location)
    setRooftop({
      ...DEFAULT_ROOFTOP,
      ...detail.rooftop,
      obstacle_details: detail.rooftop.obstacle_details ?? DEFAULT_ROOFTOP.obstacle_details,
    })
    setConsumption({
      ...DEFAULT_CONSUMPTION,
      ...detail.consumption,
      appliances:
        detail.consumption.appliances && detail.consumption.appliances.length > 0
          ? detail.consumption.appliances
          : DEFAULT_APPLIANCES,
      monthly_records: detail.consumption.monthly_records ?? [],
    })
    setRooftopCalculation(null)
  }

  const syncDraftStep = async (step: 'location' | 'rooftop' | 'consumption' | 'complete') => {
    const resolvedConsumption: ConsumptionInput = consumptionCalculation
      ? {
          ...consumption,
          monthly_units_kwh: consumptionCalculation.monthly_kwh,
          monthly_bill_inr: consumptionCalculation.average_monthly_bill_inr,
          tariff_per_kwh_inr: consumptionCalculation.effective_tariff_inr_per_kwh,
        }
      : consumption

    if (!activeId) {
      const created = await createDraftAssessment({
        title: title.trim() || `${location.city} Solar Plan`,
        location,
        rooftop,
        consumption: resolvedConsumption,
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
      ...(step === 'consumption' ? { consumption: resolvedConsumption } : {}),
      ...(step === 'complete'
        ? { location, rooftop, consumption: resolvedConsumption, status: 'Completed' }
        : {}),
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
        consumptionCalculation,
        rooftopCalculation,
        recommendationResult,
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
