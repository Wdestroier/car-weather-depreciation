import { AppLocalization } from '../locales/AppLocalization'

export function formatNumber(n: number, digits = 2) {
  return n.toLocaleString(AppLocalization.current.locale, { maximumFractionDigits: digits })
}
