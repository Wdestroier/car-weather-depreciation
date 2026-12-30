import type { CarColor } from '../models/CarColor'
import type { PaintWearLevel } from '../models/PaintWearLevel'
import { EnglishAppLocalization } from './EnglishAppLocalization'
import { PortugueseAppLocalization } from './PortugueseAppLocalization'

export abstract class AppLocalization {
  static readonly current: AppLocalization = AppLocalization.resolve(
    window.location.pathname,
    navigator.language,
  )

  private static resolve(path: string, language: string): AppLocalization {
    switch (path.split('/')[1].toLowerCase()) {
      case 'en-us':
        return new EnglishAppLocalization()
      case 'pt-br':
        return new PortugueseAppLocalization()
      default:
        return language.toLowerCase().split('-')[0] === 'pt'
          ? new PortugueseAppLocalization()
          : new EnglishAppLocalization()
    }
  }

  abstract readonly locale: string
  abstract readonly pageTitle: string
  abstract readonly close: string
  abstract readonly loading: string
  abstract readonly loadError: string
  abstract readonly retry: string
  abstract readonly howItWorks: string
  abstract readonly garage: string
  abstract readonly overview: string
  abstract readonly exposureHistory: string
  abstract readonly history: string
  abstract readonly noExposures: string
  abstract readonly editExposure: string
  abstract readonly deleteExposure: string
  abstract readonly noVehicles: string
  abstract readonly editVehicle: string
  abstract readonly deleteVehicle: string
  abstract readonly addVehicle: string
  abstract readonly emptyGarage: string
  abstract readonly emptyGarageHint: string
  abstract readonly imageUnavailable: string
  abstract readonly addExposure: string
  abstract readonly register: string
  abstract readonly removeVehicleTitle: string
  abstract readonly removeExposureTitle: string
  abstract readonly invalidInterval: string
  abstract readonly connectionError: string
  abstract readonly saving: string
  abstract readonly confirmDelete: string
  abstract readonly save: string
  abstract readonly removeExposure: string
  abstract readonly brand: string
  abstract readonly model: string
  abstract readonly year: string
  abstract readonly color: string
  abstract readonly locationError: string
  abstract readonly manualCoordinates: string
  abstract readonly startTime: string
  abstract readonly endTime: string
  abstract readonly latitude: string
  abstract readonly longitude: string
  abstract readonly useLocation: string
  abstract readonly apiDocs: string
  abstract readonly solarExposure: string
  abstract readonly chartPeriod: string
  abstract readonly totalTime: string
  abstract readonly paintCondition: string
  abstract readonly wearEstimate: string
  abstract readonly newPaint: string
  abstract readonly nextStage: string
  abstract readonly lastStage: string
  abstract readonly noNextStage: string
  abstract readonly weatherError: string
  abstract readonly overlap: string
  abstract readonly notFound: string
  abstract readonly requestError: string
  abstract readonly instructions: string
  abstract readonly chartExplanation: string
  abstract readonly wearExplanation: string
  abstract paintWearLevel(level: PaintWearLevel): string
  abstract carColor(color: CarColor): string
  abstract removeVehicle(model: string): string
  abstract lastDays(days: number): string
  abstract sunHours(hours: string): string
  abstract forecastDate(stage: PaintWearLevel, date: string): string
  abstract forecastEnergy(stage: PaintWearLevel, energy: string): string
}
