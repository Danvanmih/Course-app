import { badRequest } from './errors.js'

const statuses = ['available', 'preorder', 'out_of_stock'] as const
const maxItems = 500

export type SummaryGame = {
  status: (typeof statuses)[number]
  releaseDate: string
}

export type GameSummary = {
  total: number
  availableShare: number
  overduePreorders: number
}

// today передаётся снаружи, чтобы расчёт не зависел от текущей даты и легко проверялся.
export function calculateGameSummary(items: SummaryGame[], today: string): GameSummary {
  const total = items.length
  const available = items.filter((item) => item.status === 'available').length

  return {
    total,
    // Доля игр в наличии в процентах, с одним знаком после запятой.
    availableShare: total === 0 ? 0 : Math.round((available / total) * 1000) / 10,
    // Дата выхода прошла, а игра всё ещё в предзаказе. Сегодняшний день не считается.
    overduePreorders: items.filter(
      (item) => item.status === 'preorder' && item.releaseDate < today,
    ).length,
  }
}

export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function parseSummaryGame(value: unknown, index: number): SummaryGame {
  if (typeof value !== 'object' || value === null) {
    throw badRequest(`items[${index}] должен быть объектом`)
  }

  const item = value as Record<string, unknown>
  const status = statuses.find((known) => known === item.status)

  if (!status) {
    throw badRequest(`items[${index}].status: допустимы ${statuses.join(', ')}`)
  }

  if (!isCalendarDate(item.releaseDate)) {
    throw badRequest(`items[${index}].releaseDate должен быть датой YYYY-MM-DD`)
  }

  return { status, releaseDate: item.releaseDate }
}

export function parseSummaryBody(value: unknown): SummaryGame[] {
  if (typeof value !== 'object' || value === null || !('items' in value) || !Array.isArray(value.items)) {
    throw badRequest('Ожидается объект с массивом items')
  }

  if (value.items.length > maxItems) {
    throw badRequest(`Можно передать не больше ${maxItems} записей`)
  }

  return value.items.map(parseSummaryGame)
}
