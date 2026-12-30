import { AppLocalization } from '../locales/AppLocalization'

export function formatDateTimeInput(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(AppLocalization.current.locale)
}

export function formatTime(value: string) {
  return new Date(value).toLocaleTimeString(AppLocalization.current.locale, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDayMonth(date: Date) {
  return date.toLocaleDateString(AppLocalization.current.locale, { day: '2-digit', month: '2-digit' })
}

export function formatMonthYear(date: string) {
  return new Date(date + 'T12:00').toLocaleDateString(AppLocalization.current.locale, {
    month: 'short',
    year: 'numeric',
  })
}
