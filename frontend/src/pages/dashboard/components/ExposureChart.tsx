import { useState } from 'react'
import type { ExposureInterval } from '../../../models/ExposureInterval'
import { formatDateTimeInput, formatDayMonth } from '../../../intl/DateFormatting'
import { formatNumber } from '../../../intl/NumberFormatting'
import './ExposureChart.css'

export function ExposureChart({ records, days }: { records: ExposureInterval[]; days: number }) {
  const [focus, setFocus] = useState<number>()

  const series = Array.from({ length: days }, (_, index) => {
    const d = new Date()
    d.setDate(d.getDate() - days + 1 + index)

    const day = formatDateTimeInput(d).slice(0, 10)

    const value = records.reduce(
      (sum, row) =>
        formatDateTimeInput(new Date(row.started_at)).startsWith(day)
          ? sum + row.solar_exposure_wh_m2 / 1000
          : sum,
      0,
    )

    return {
      day,
      value,
      label: formatDayMonth(d),
    }
  })

  const max = Math.max(3, Math.ceil(Math.max(...series.map((d) => d.value)) / 3) * 3)
  const x = (i: number) => (600 * i) / (days - 1)
  const y = (i: number) => 120 - (series[i].value * 120) / max

  const path = series
    .map((_, i) => {
      if (!i) return 'M0 ' + y(0)
      const mid = (x(i) + x(i - 1)) / 2
      return `C${mid} ${y(i - 1)}, ${mid} ${y(i)}, ${x(i)} ${y(i)}`
    })
    .join(' ')

  return (
    <div className="chart" onMouseLeave={() => setFocus(undefined)}>
      {[0, 1, 2, 3].map((i) => (
        <div className="gridline" key={i} style={{ bottom: (i * 100) / 3 + '%' }}>
          <span>{(i * max) / 3}</span>
        </div>
      ))}
      <svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="sunlight" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#ff9b38" stopOpacity=".44" />
            <stop offset="1" stopColor="#ffbf52" stopOpacity=".04" />
          </linearGradient>
        </defs>
        <path d={path + ' L600 120 H0 Z'} fill="url(#sunlight)" />
        <path
          d={path}
          stroke="#ed7a19"
          strokeWidth="2.8"
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
      </svg>
      {series.map((d, i) => (
        <button
          key={d.day}
          className="point"
          style={{ left: x(i) / 6 + '%', width: 95 / days + '%' }}
          onMouseEnter={() => setFocus(i)}
          onFocus={() => setFocus(i)}
          onBlur={() => setFocus(undefined)}
          onClick={() => setFocus(i)}
          aria-label={d.label + ' • ' + formatNumber(d.value, 3) + ' kWh/m²'}
        >
          {(days === 7 || focus === i) && <i style={{ top: y(i) / 1.2 + '%' }} />}
          {Array.from({ length: 7 }, (_, tick) => Math.round((tick * (days - 1)) / 6)).includes(
            i,
          ) && <span>{d.label}</span>}
          {focus === i && (
            <b style={{ bottom: 105 - y(i) / 1.2 + '%' }}>{formatNumber(d.value, 3)} kWh/m²</b>
          )}
        </button>
      ))}
    </div>
  )
}
