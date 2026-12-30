import type { PaintWearLevel } from './PaintWearLevel'

export type VehicleExposureSummary = {
  total_exposure_kwh_m2: number
  total_hours: number
  paint_wear_level: PaintWearLevel
  next_paint_wear_level: PaintWearLevel | null
  estimated_wear_date: string | null
  threshold_kwh_m2: number | null
  remaining_exposure_kwh_m2: number | null
}
