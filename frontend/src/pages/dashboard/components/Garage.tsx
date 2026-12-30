import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { AppLocalization } from '../../../locales/AppLocalization'
import type { Vehicle } from '../../../models/Vehicle'
import './Garage.css'

type Props = {
  cars: Vehicle[]
  selected?: number
  select: (id: number) => void
  edit: (car?: Vehicle) => void
  remove: (car: Vehicle) => void
}

export function Garage({ cars, selected, select, edit, remove }: Props) {
  return (
    <>
      {!cars.length && <p>{AppLocalization.current.noVehicles}</p>}
      {cars.map((v) => (
        <div className="row choice" key={v.id}>
          <button onClick={() => select(v.id)}>
            {v.id === selected && <Check size={16} />}
            {v.brand} {v.model} · {v.year} · {AppLocalization.current.carColor(v.color)}
          </button>
          <button aria-label={AppLocalization.current.editVehicle} onClick={() => edit(v)}>
            <Pencil size={17} />
          </button>
          <button aria-label={AppLocalization.current.deleteVehicle} onClick={() => remove(v)}>
            <Trash2 size={17} />
          </button>
        </div>
      ))}
      <button className="primary" onClick={() => edit()}>
        <Plus size={18} />
        {AppLocalization.current.addVehicle}
      </button>
    </>
  )
}
