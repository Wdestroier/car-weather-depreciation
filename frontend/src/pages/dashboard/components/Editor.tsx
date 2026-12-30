import { AppLocalization } from '../../../locales/AppLocalization'
import { useState, type FormEvent } from 'react'
import { Dialog } from '../../../components/Dialog'
import type { Vehicle, VehicleInput } from '../../../models/Vehicle'
import type { ExposureInterval } from '../../../models/ExposureInterval'
import { VehicleService } from '../../../services/VehicleService'
import { VehicleForm } from './VehicleForm'
import { ExposureForm } from './ExposureForm'

export type Action =
  | { kind: 'car'; vehicle?: Vehicle }
  | { kind: 'removeCar'; vehicle: Vehicle }
  | { kind: 'record'; vehicle: Vehicle; record?: ExposureInterval }
  | { kind: 'removeRecord'; vehicle: Vehicle; record: ExposureInterval }

type Props = { action: Action; close: () => void; saved: (id?: number) => void }

export function Editor({ action, close, saved }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const titles = {
    car: action.vehicle ? AppLocalization.current.editVehicle : AppLocalization.current.addVehicle,
    removeCar: AppLocalization.current.removeVehicleTitle,
    record:
      action.kind === 'record' && action.record
        ? AppLocalization.current.editExposure
        : AppLocalization.current.addExposure,
    removeRecord: AppLocalization.current.removeExposureTitle,
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const values = new FormData(e.currentTarget)
    const field = (k: string) => String(values.get(k)).trim()

    setBusy(true)
    setError('')

    try {
      switch (action.kind) {
        case 'car': {
          const data: VehicleInput = {
            brand: field('brand'),
            model: field('model'),
            year: +field('year'),
            color: field('color') as VehicleInput['color'],
          }

          const vehicle = action.vehicle
            ? await VehicleService.update(action.vehicle.id, data)
            : await VehicleService.create(data)

          saved(vehicle.id)
          break
        }
        case 'removeCar':
          await VehicleService.delete(action.vehicle.id)
          saved()
          break
        case 'record': {
          const start = new Date(field('start'))
          const end = new Date(field('end'))
          if (end <= start || +end > Date.now()) throw new Error(AppLocalization.current.invalidInterval)

          const data = {
            started_at: start.toISOString(),
            ended_at: end.toISOString(),
            latitude: +field('latitude'),
            longitude: +field('longitude'),
          }

          if (action.record)
            await VehicleService.updateExposure(action.vehicle.id, action.record.id, data)
          else await VehicleService.addExposure(action.vehicle.id, data)

          saved(action.vehicle.id)
          break
        }
        case 'removeRecord':
          await VehicleService.deleteExposure(action.vehicle.id, action.record.id)
          saved(action.vehicle.id)
          break
      }
    } catch (err) {
      setError(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : AppLocalization.current.connectionError,
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog title={titles[action.kind]} close={close} busy={busy}>
      <form onSubmit={submit}>
        {action.kind === 'car' && <VehicleForm vehicle={action.vehicle} />}
        {action.kind === 'record' && <ExposureForm record={action.record} setError={setError} />}
        {action.kind === 'removeCar' && <p>{AppLocalization.current.removeVehicle(action.vehicle.model)}</p>}
        {action.kind === 'removeRecord' && <p>{AppLocalization.current.removeExposure}</p>}
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy
            ? AppLocalization.current.saving
            : action.kind.startsWith('remove')
              ? AppLocalization.current.confirmDelete
              : AppLocalization.current.save}
        </button>
      </form>
    </Dialog>
  )
}
