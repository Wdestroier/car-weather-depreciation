import { AppLocalization } from '../../../locales/AppLocalization'

export function HowItWorks() {
  return (
    <div className="info">
      <p>{AppLocalization.current.instructions}</p>
      <p>{AppLocalization.current.chartExplanation}</p>
      <p>{AppLocalization.current.wearExplanation}</p>
      <a href="/api/docs/" target="_blank" rel="noreferrer">
        {AppLocalization.current.apiDocs} ↗
      </a>
    </div>
  )
}
