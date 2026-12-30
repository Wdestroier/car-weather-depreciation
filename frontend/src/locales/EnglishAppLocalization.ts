import { CarColor } from '../models/CarColor'
import { PaintWearLevel } from '../models/PaintWearLevel'
import type { AppLocalization } from './AppLocalization'

export class EnglishAppLocalization implements AppLocalization {
  readonly locale = 'en-US'
  readonly pageTitle = 'Car Exposure | Vehicle sun exposure'
  readonly close = 'Close'
  readonly loading = 'Loading…'
  readonly loadError = "We couldn't load your garage."
  readonly retry = 'Try again'
  readonly howItWorks = 'How it works'
  readonly garage = 'My garage'
  readonly overview = 'Overview'
  readonly exposureHistory = 'Exposure history'
  readonly history = 'History'
  readonly noExposures = 'No exposures logged yet.'
  readonly editExposure = 'Edit exposure'
  readonly deleteExposure = 'Delete exposure'
  readonly noVehicles = 'No vehicles in your garage.'
  readonly editVehicle = 'Edit vehicle'
  readonly deleteVehicle = 'Delete vehicle'
  readonly addVehicle = 'Add vehicle'
  readonly emptyGarage = 'Your garage is empty'
  readonly emptyGarageHint =
    'Add a vehicle to track its sun exposure and estimate paint wear.'
  readonly imageUnavailable = 'Image unavailable'
  readonly addExposure = 'Log exposure'
  readonly register = 'Log'
  readonly removeVehicleTitle = 'Delete vehicle?'
  readonly removeExposureTitle = 'Delete exposure?'
  readonly invalidInterval = 'The end time must be after the start time and in the past.'
  readonly connectionError = 'Connection failed. Please try again.'
  readonly saving = 'Saving…'
  readonly confirmDelete = 'Confirm deletion'
  readonly save = 'Save'
  readonly removeExposure = 'The summary will be recalculated without this interval.'
  readonly brand = 'Make'
  readonly model = 'Model and trim'
  readonly year = 'Year'
  readonly color = 'Color'
  readonly locationError = 'Location unavailable. Enter the coordinates manually.'
  readonly manualCoordinates = 'Enter the coordinates manually.'
  readonly startTime = 'Start (local time)'
  readonly endTime = 'End (local time)'
  readonly latitude = 'Latitude'
  readonly longitude = 'Longitude'
  readonly useLocation = 'Use current location'
  readonly apiDocs = 'API documentation'
  readonly solarExposure = 'Solar exposure'
  readonly chartPeriod = 'Chart period'
  readonly totalTime = 'Total exposure time'
  readonly paintCondition = 'Paint condition'
  readonly wearEstimate = 'How we estimate paint wear'
  readonly newPaint = 'New'
  readonly nextStage = 'Next stage'
  readonly lastStage = 'Final stage'
  readonly noNextStage = 'No further stages are expected.'
  readonly weatherError =
    'Solar data is unavailable. Check your connection and access to the OpenWeather Solar Irradiance API.'
  readonly overlap = 'This time overlaps an existing exposure.'
  readonly notFound = 'Record not found. Refresh the page.'
  readonly requestError = 'Check the details and try again.'
  readonly instructions =
    'Add your vehicle and log when and where it was in the sun. OpenWeather provides solar energy data for that time and location.'
  readonly chartExplanation =
    'The chart groups exposures by the day they started, using local time. Totals include the entire history.'
  readonly wearExplanation =
    'We estimate paint wear from cumulative solar exposure and use the daily average to predict the next stage. The estimate starts with your first entry and does not account for the actual condition of the paint, shade, or clear coat protection.'

  paintWearLevel(level: PaintWearLevel): string {
    return this.paintWearLabels[level]
  }

  private readonly paintWearLabels: Record<PaintWearLevel, string> = {
    [PaintWearLevel.FACTORY_NEW]: 'Factory new',
    [PaintWearLevel.SLIGHTLY_WORN]: 'Slightly worn',
    [PaintWearLevel.WORN]: 'Worn',
    [PaintWearLevel.HEAVILY_WORN]: 'Heavily worn',
  }

  carColor(color: CarColor): string {
    return this.carColorLabels[color]
  }

  private readonly carColorLabels: Record<CarColor, string> = {
    [CarColor.WHITE]: 'White',
    [CarColor.BLACK]: 'Black',
    [CarColor.SILVER]: 'Silver',
    [CarColor.GRAY]: 'Gray',
    [CarColor.RED]: 'Red',
    [CarColor.BLUE]: 'Blue',
    [CarColor.GREEN]: 'Green',
    [CarColor.YELLOW]: 'Yellow',
    [CarColor.ORANGE]: 'Orange',
    [CarColor.BROWN]: 'Brown',
    [CarColor.BEIGE]: 'Beige',
    [CarColor.GOLD]: 'Gold',
    [CarColor.PURPLE]: 'Purple',
  }

  removeVehicle(model: string): string {
    return `Remove ${model} and its exposure history from your garage?`
  }

  lastDays(days: number): string {
    return `Last ${days} days`
  }

  sunHours(hours: string): string {
    return `${hours} h in the sun`
  }

  forecastDate(stage: PaintWearLevel, date: string): string {
    return `${this.paintWearLevel(stage)} by ${date}`
  }

  forecastEnergy(stage: PaintWearLevel, energy: string): string {
    return `${this.paintWearLevel(stage)} after another ${energy} kWh/m²`
  }
}
