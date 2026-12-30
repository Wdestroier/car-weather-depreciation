export type ExposureInterval = {
  id: number
  started_at: string
  ended_at: string
  latitude: number
  longitude: number
  solar_exposure_wh_m2: number
}

export type ExposureInput = Omit<ExposureInterval, 'id' | 'solar_exposure_wh_m2'>
