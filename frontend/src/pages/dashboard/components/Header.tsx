import { AppLocalization } from '../../../locales/AppLocalization'
import { useEffect, useState } from 'react'
import { CarFront, ChevronDown } from 'lucide-react'
import './Header.css'

type Props = { hasVehicle: boolean; info: () => void; garage: () => void }

export function Header({ hasVehicle, info, garage }: Props) {
  const [history, setHistory] = useState(false)

  useEffect(() => {
    const section = document.getElementById('history')
    if (!section) {
      setHistory(false)
      return
    }

    const update = () =>
      setHistory(section.getBoundingClientRect().top < window.innerHeight * 0.75 && scrollY > 80)

    update()
    window.addEventListener('scroll', update)

    return () => window.removeEventListener('scroll', update)
  }, [hasVehicle])

  return (
    <header id="home">
      <div className="wrap row">
        <a className="logo" href="#home">
          <img width="49" src="/car-exposure.svg" alt="" />
          Car Exposure
        </a>
        <nav>
          <a className={!history ? 'active' : ''} href="#home">
            {AppLocalization.current.overview}
          </a>
          {hasVehicle && (
            <a className={history ? 'active' : ''} href="#history">
              {AppLocalization.current.history}
            </a>
          )}
          <button onClick={info}>{AppLocalization.current.howItWorks}</button>
        </nav>
        <button className="garage" aria-label={AppLocalization.current.garage} onClick={garage}>
          <CarFront size={20} />
          <span>{AppLocalization.current.garage}</span>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  )
}
