import { AppLocalization } from '../../../locales/AppLocalization'
import { LocateFixed } from 'lucide-react'
import type { ExposureInterval } from '../../../models/ExposureInterval'
import { formatDateTimeInput } from '../../../intl/DateFormatting'

export function ExposureForm({
  record,
  setError,
}: {
  record?: ExposureInterval
  setError: (message: string) => void
}) {
  function locate(form: HTMLFormElement) {
    if (!navigator.geolocation) return setError(AppLocalization.current.manualCoordinates)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!form.isConnected) return
        const input = (key: string) => form.elements.namedItem(key) as HTMLInputElement
        input('latitude').value = coords.latitude.toFixed(6)
        input('longitude').value = coords.longitude.toFixed(6)
        setError('')
      },
      () => setError(AppLocalization.current.locationError),
      { timeout: 8000 },
    )
  }

  return (
    <>
      <label>
        {AppLocalization.current.startTime}
        <input
          type="datetime-local"
          name="start"
          required
          max={formatDateTimeInput(new Date())}
          defaultValue={formatDateTimeInput(new Date(record?.started_at ?? Date.now() - 3600000))}
        />
      </label>
      <label>
        {AppLocalization.current.endTime}
        <input
          type="datetime-local"
          name="end"
          required
          max={formatDateTimeInput(new Date())}
          defaultValue={formatDateTimeInput(new Date(record?.ended_at ?? Date.now()))}
        />
      </label>
      <div className="pair">
        <label>
          {AppLocalization.current.latitude}
          <input
            required
            name="latitude"
            type="number"
            step="0.000001"
            min="-90"
            max="90"
            placeholder="-27.59"
            defaultValue={record?.latitude}
          />
        </label>
        <label>
          {AppLocalization.current.longitude}
          <input
            required
            name="longitude"
            type="number"
            step="0.000001"
            min="-180"
            max="180"
            placeholder="-48.55"
            defaultValue={record?.longitude}
          />
        </label>
      </div>
      <button type="button" className="link" onClick={(e) => locate(e.currentTarget.form!)}>
        <LocateFixed size={16} /> {AppLocalization.current.useLocation}
      </button>
    </>
  )
}
