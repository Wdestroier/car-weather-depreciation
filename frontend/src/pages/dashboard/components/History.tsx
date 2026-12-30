import { AppLocalization } from '../../../locales/AppLocalization'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { ExposureInterval } from '../../../models/ExposureInterval'
import { formatDate, formatTime } from '../../../intl/DateFormatting'
import { formatNumber } from '../../../intl/NumberFormatting'
import './History.css'

type Props = {
  records: ExposureInterval[]
  edit: (row?: ExposureInterval) => void
  remove: (row: ExposureInterval) => void
}

export function History({ records, edit, remove }: Props) {
  return (
    <section id="history">
      <div className="row">
        <h2>{AppLocalization.current.exposureHistory}</h2>

        <button className="link" onClick={() => edit()}>
          <Plus size={17} /> {AppLocalization.current.register}
        </button>
      </div>
      {!records.length && <p className="py-8">{AppLocalization.current.noExposures}</p>}
      {records.map((row) => (
        <div key={row.id} className="entry">
          <strong>{formatDate(row.started_at)}</strong>
          <span>
            {formatTime(row.started_at)} –{' '}
            {formatDate(row.started_at) !== formatDate(row.ended_at) &&
              formatDate(row.ended_at) + ' '}
            {formatTime(row.ended_at)}
          </span>
          <span className="coords">
            {formatNumber(row.latitude, 6)}°, {formatNumber(row.longitude, 6)}°
          </span>
          <strong>{formatNumber(row.solar_exposure_wh_m2 / 1000, 3)} kWh/m²</strong>

          <div className="flex gap-3">
            <button aria-label={AppLocalization.current.editExposure} onClick={() => edit(row)}>
              <Pencil size={16} />
            </button>
            <button aria-label={AppLocalization.current.deleteExposure} onClick={() => remove(row)}>
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </section>
  )
}
