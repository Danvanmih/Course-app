import type { Game } from '../types/game'

export type GameSummary = {
  total: number
  availableShare: number
  overduePreorders: number
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

type SummaryResponse = {
  data?: GameSummary
  error?: { code: string; message: string }
}

export async function getGameSummary(games: Game[]): Promise<GameSummary> {
  if (!apiBaseUrl) {
    throw new Error('Не настроена переменная VITE_API_BASE_URL.')
  }

  // Серверу нужны только два поля: названия, владелец и токен не отправляются.
  const items = games.map(({ status, releaseDate }) => ({ status, releaseDate }))
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/api/summary/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })
  } catch {
    throw new Error('API сводки недоступен. Каталог игр продолжает работать.')
  }

  const payload = (await response.json().catch(() => null)) as SummaryResponse | null

  if (!response.ok || !payload?.data) {
    throw new Error(payload?.error?.message ?? `API вернул неожиданный ответ (${response.status}).`)
  }

  return payload.data
}
