import { useState } from 'react'
import { CalendarDays, ChevronDown, Clock3, Info, ShieldCheck, Sun } from 'lucide-react'
import type { ExposureInterval } from '../../../models/ExposureInterval'
import { AppLocalization } from '../../../locales/AppLocalization'
import { PaintWearLevel } from '../../../models/PaintWearLevel'
import type { VehicleExposureSummary } from '../../../models/VehicleExposureSummary'
import { formatMonthYear } from '../../../intl/DateFormatting'
import { formatNumber } from '../../../intl/NumberFormatting'
import { ExposureChart } from './ExposureChart'
import './Overview.css'

type Props = { records: ExposureInterval[]; summary: VehicleExposureSummary; info: () => void }

export function Overview({ records, summary, info }: Props) {
  const [days, setDays] = useState(7)
  const stage = Object.values(PaintWearLevel).indexOf(summary.paint_wear_level)
  const next = summary.next_paint_wear_level
  const forecast = summary.estimated_wear_date
  
  return (
    <section className="overview">
      <article>
        <div className="row">
          <h2>
            <Sun /> {AppLocalization.current.solarExposure}
          </h2>
          <label className="period">
            <select
              aria-label={AppLocalization.current.chartPeriod}
              value={days}
              onChange={(e) => setDays(+e.target.value)}
            >
              {[7, 14, 30].map((n) => (
                <option key={n} value={n}>
                  {AppLocalization.current.lastDays(n)}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
        <div className="stat">
          {formatNumber(summary.total_exposure_kwh_m2, 3)} <small>kWh/m²</small>
          <span title={AppLocalization.current.totalTime}>
            <Clock3 size={16} /> {AppLocalization.current.sunHours(formatNumber(summary.total_hours))}
          </span>
        </div>
        <ExposureChart records={records} days={days} />
      </article>
      <article className="paint">
        <div className="row">
          <h2>
            <ShieldCheck /> {AppLocalization.current.paintCondition}
          </h2>
          <button aria-label={AppLocalization.current.wearEstimate} onClick={info}>
            <Info size={19} />
          </button>
        </div>
        <div className="stat">{AppLocalization.current.paintWearLevel(summary.paint_wear_level)}</div>
        <div className="scale">
          {['#51986c', '#c4b23e', '#ee8d33', '#de5942'].map((color, i) => (
            <div key={color} style={{ background: color }}>
              {i === stage && <i style={{ background: color }} />}
            </div>
          ))}
        </div>
        <div className="row labels">
          <span>{AppLocalization.current.newPaint}</span>
          <span>{AppLocalization.current.paintWearLevel(PaintWearLevel.HEAVILY_WORN)}</span>
        </div>
        <div className="forecast">
          <CalendarDays size={21} />
          <div>
            <strong>{next ? AppLocalization.current.nextStage : AppLocalization.current.lastStage}</strong>
            <p>
              {next
                ? forecast
                  ? AppLocalization.current.forecastDate(next, formatMonthYear(forecast))
                  : AppLocalization.current.forecastEnergy(
                      next,
                      formatNumber(summary.remaining_exposure_kwh_m2 ?? 0, 3),
                    )
                : AppLocalization.current.noNextStage}
            </p>
          </div>
        </div>
      </article>
    </section>
  )
}
