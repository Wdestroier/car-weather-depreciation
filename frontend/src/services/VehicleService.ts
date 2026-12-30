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
    throw new Error(
      'Dados solares indisponíveis. Confira a conexão e o acesso à API Solar Irradiance da OpenWeather.',
    )
  }
  if (!response.ok) {
    const error = JSON.stringify(await response.json().catch(() => ({})))
    if (error.includes('already has')) throw new Error('Já existe uma exposição nesse horário.')
    if (response.status === 404) throw new Error('Registro não encontrado. Atualize a página.')
    throw new Error('Não foi possível concluir. Confira os dados e tente novamente.')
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
}
