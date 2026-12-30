import { AppLocalization } from '../../../locales/AppLocalization'
import { Plus } from 'lucide-react'
import './EmptyGarage.css'

export function EmptyGarage({ add }: { add: () => void }) {
  return (
    <section className="empty-garage wrap">
      <svg viewBox="0 0 420 194" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="sun" x2="0" y2="1">
            <stop stopColor="#ff791b" />
            <stop offset="1" stopColor="#ffdb95" />
          </linearGradient>
          <linearGradient id="drive" x2="0" y2="1">
            <stop stopColor="#ded8cf" />
            <stop offset="1" stopColor="#f9f8f5" />
          </linearGradient>
        </defs>
        <circle cx="272" cy="78" r="64" fill="url(#sun)" />
        <path d="M2 146L90 91l48 20 54-45 82 56 63-34 81 58" fill="#efe9df" />
        <path d="M19 146l58-25 82 23 139-31 99 33" fill="#e5ddd0" />
        <path d="M167 146h86l61 47H106z" fill="url(#drive)" />
        <g stroke="#292722" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M49 146h322M131 146V85l79-44 79 44v61" fill="#fffdfa" />
          <path d="M118 91l92-52 92 52" strokeWidth="7" />
          <path d="M151 146V88h118v58" fill="#e7e3db" />
          <path d="M151 104h118m-118 15h118m-118 15h118" strokeWidth="2" />
          <path d="M202 72h16" stroke="#ed781e" />
          <path d="M95 145v-20m226 20v-16" strokeWidth="3" />
          <path
            d="M96 82c-6 0-15 33-15 41 0 15 28 15 28 0 0-9-8-41-13-41ZM321 101c-4 0-11 19-11 26 0 12 22 12 22 0 0-6-7-26-11-26Z"
            fill="#49473f"
            strokeWidth="2"
          />
        </g>
      </svg>
      <h1>{AppLocalization.current.emptyGarage}</h1>
      <p>{AppLocalization.current.emptyGarageHint}</p>
      <button className="primary" onClick={add}>
        <Plus size={20} />
        {AppLocalization.current.addVehicle}
      </button>
    </section>
  )
}
