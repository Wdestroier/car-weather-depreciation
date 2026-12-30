import type { CarColor } from './CarColor'

export type Vehicle = {
  id: number
  brand: string
  model: string
  year: number
  color: CarColor
}

export type VehicleInput = Omit<Vehicle, 'id'>
