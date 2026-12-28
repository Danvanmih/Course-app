import { badRequest } from './errors.js'

const dayMs = 24 * 60 * 60 * 1000
const maxRangeDays = 50 * 366

export type DateRange = { from: string; to: string; today: string }

export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

// release_date - календарный день без времени, поэтому обе границы включаются.
export function parseDateRange(query: Record<string, unknown>, now = new Date()): DateRange {
  const { from, to } = query

  if (!isCalendarDate(from) || !isCalendarDate(to)) {
    throw badRequest('Параметры from и to обязательны, формат YYYY-MM-DD')
  }

  if (from > to) {
    throw badRequest('Начало периода не может быть позже конца')
  }

  if ((Date.parse(to) - Date.parse(from)) / dayMs > maxRangeDays) {
    throw badRequest('Период не может быть длиннее 50 лет')
  }

  return { from, to, today: now.toISOString().slice(0, 10) }
}
