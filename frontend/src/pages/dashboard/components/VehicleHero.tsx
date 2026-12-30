import { useState } from 'react'
import { CarFront, CircleHelp, Plus } from 'lucide-react'
import { AppLocalization } from '../../../locales/AppLocalization'
import type { Vehicle } from '../../../models/Vehicle'
import { VehicleService } from '../../../services/VehicleService'
import './VehicleHero.css'

type Props = { car: Vehicle; register: () => void }

export function VehicleHero({ car, register }: Props) {
  const { name, trim, bodyStyle, imageUrl } = VehicleService.findVehiclePresentation(car)
  const [failedImage, setFailedImage] = useState<string>()
  const hasImage = imageUrl && imageUrl !== failedImage
  const color = AppLocalization.current.carColor(car.color)

  return (
    <section className={hasImage ? 'hero' : 'hero unknown'}>
      {hasImage ? (
        <img
          className="scene"
          src={imageUrl}
          alt={`${car.brand} ${car.model} ${car.year} · ${color}`}
          onError={() => setFailedImage(imageUrl)}
        />
      ) : (
        <div
          className="placeholder"
          role="img"
          aria-label={AppLocalization.current.imageUnavailable}
        >
          <CarFront />
          <CircleHelp />
        </div>
      )}
      <div className="wrap">
        <div className="intro">
          <div className="brand">{car.brand}</div>
          <h1>
            {name}
            {trim && (
              <>
                {' '}
                <em>{trim}</em>
              </>
            )}
          </h1>
          <div className="meta">
            {bodyStyle && (
              <>
                <span>{bodyStyle}</span>
                <b />
              </>
            )}
            <span>{car.year}</span>
            <b />
            <span className="flex items-center gap-2">
              <i style={{ backgroundColor: car.color }} />
              {color}
            </span>
          </div>
          <button className="primary" onClick={register}>
            <Plus size={20} />
            {AppLocalization.current.addExposure}
          </button>
        </div>
      </div>
    </section>
  )
}
