import { AppLocalization } from '../../../locales/AppLocalization'
import { CarColor } from '../../../models/CarColor'
import type { VehicleInput } from '../../../models/Vehicle'

const defaults: VehicleInput = {
  brand: 'Chevrolet',
  model: 'Onix Hatch RS',
  year: 2027,
  color: CarColor.BLACK,
}

export function VehicleForm({ vehicle = defaults }: { vehicle?: VehicleInput }) {
  return (
    <>
      <label>
        {AppLocalization.current.brand}
        <input required name="brand" maxLength={100} defaultValue={vehicle.brand} />
      </label>
      <label>
        {AppLocalization.current.model}
        <input required name="model" maxLength={100} defaultValue={vehicle.model} />
      </label>
      <div className="pair">
        <label>
          {AppLocalization.current.year}
          <input
            name="year"
            type="number"
            min="1885"
            max="32767"
            required
            defaultValue={vehicle.year}
          />
        </label>
        <label>
          {AppLocalization.current.color}
          <select name="color" defaultValue={vehicle.color}>
            {Object.values(CarColor).map((color) => (
              <option key={color} value={color}>
                {AppLocalization.current.carColor(color)}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  )
}
