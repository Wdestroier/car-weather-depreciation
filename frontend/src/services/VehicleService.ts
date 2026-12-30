import { AppLocalization } from '../locales/AppLocalization'
import { CarColor } from '../models/CarColor'
import type { Vehicle, VehicleInput } from '../models/Vehicle'
import type { ExposureInterval, ExposureInput } from '../models/ExposureInterval'
import type { VehicleExposureSummary } from '../models/VehicleExposureSummary'

async function request<T>(path = '', method = 'GET', data?: object): Promise<T> {
  const response = await fetch('/api/vehicles/' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (response.status === 204) return undefined as T
  if (response.status === 502) {
    throw new Error(AppLocalization.current.weatherError)
  }
  if (!response.ok) {
    const error = JSON.stringify(await response.json().catch(() => ({})))
    if (error.includes('already has')) throw new Error(AppLocalization.current.overlap)
    if (response.status === 404) throw new Error(AppLocalization.current.notFound)
    throw new Error(AppLocalization.current.requestError)
  }
  return response.json()
}

export const VehicleService = {
  list: () => request<Vehicle[]>(),
  create: (data: VehicleInput) => request<Vehicle>('', 'POST', data),
  update: (id: number, data: VehicleInput) => request<Vehicle>(id + '/', 'PUT', data),
  delete: (id: number) => request<void>(id + '/', 'DELETE'),
  getSummary: (id: number) => request<VehicleExposureSummary>(id + '/summary/'),
  listExposures: (id: number) => request<ExposureInterval[]>(id + '/exposures/'),
  addExposure: (id: number, data: ExposureInput) =>
    request<ExposureInterval>(id + '/exposures/', 'POST', data),
  updateExposure: (id: number, intervalId: number, data: ExposureInput) =>
    request<ExposureInterval>(id + '/exposures/' + intervalId + '/', 'PUT', data),
  deleteExposure: (id: number, intervalId: number) =>
    request<void>(id + '/exposures/' + intervalId + '/', 'DELETE'),

  findVehiclePresentation(vehicle: VehicleInput) {
    // Remove surrounding whitespaces, convert to lower case and collapse whitespaces to a single space.
    function normalize(value: string) {
      return value.trim().toLowerCase().replace(/\s+/g, ' ')
    }

    const brand = normalize(vehicle.brand)
    const model = normalize(vehicle.model)
    const entry = catalog.find(
      (item) =>
        item.years.includes(vehicle.year) &&
        item.brands.some((alias) => normalize(alias) === brand) &&
        item.models.some((alias) => normalize(alias) === model),
    )
    const image = entry?.images[vehicle.color]

    return {
      name: entry?.name ?? vehicle.model,
      trim: entry?.trim,
      bodyStyle: entry?.bodyStyle,
      imageUrl: image ? `/assets/cars/${image}` : undefined,
    }
  },
}

type VehicleCatalogEntry = {
  brands: string[]
  models: string[]
  years: number[]
  name: string
  trim?: string
  bodyStyle?: string
  images: Partial<Record<CarColor, string>>
}

// List only the model years and colors represented by the images in public/assets/cars.
const catalog: VehicleCatalogEntry[] = [
  {
    brands: ['Chevrolet', 'GM'],
    models: ['Onix RS', 'Onix Hatch RS', 'Onix RS Hatch'],
    years: [2027],
    name: 'Onix',
    trim: 'RS',
    bodyStyle: 'Hatch',
    images: { [CarColor.BLACK]: 'onix.webp' },
  },
]
