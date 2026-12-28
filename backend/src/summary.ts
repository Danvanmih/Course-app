import type { SupabaseClient } from '@supabase/supabase-js'
import type { DateRange } from './dates.js'
import { mapSupabaseError } from './errors.js'
import type { GameStatus } from './games.js'

const pageSize = 500

export type SummaryGame = { status: GameStatus; releaseDate: string }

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

// Supabase ограничивает размер ответа, поэтому читаем страницами до первой неполной.
// Чужие строки отсекает RLS: клиент создан с токеном пользователя.
export async function loadAllGamesForSummary(
  client: SupabaseClient,
  range: DateRange,
): Promise<SummaryGame[]> {
  const games: SummaryGame[] = []

  for (let start = 0; ; start += pageSize) {
    const { data, error } = await client
      .from('games')
      .select('status, release_date')
      .gte('release_date', range.from)
      .lte('release_date', range.to)
      .order('id')
      .range(start, start + pageSize - 1)
      .overrideTypes<{ status: GameStatus; release_date: string }[], { merge: false }>()

    if (error) {
      throw mapSupabaseError(error)
    }

    games.push(...data.map((row) => ({ status: row.status, releaseDate: row.release_date })))

    if (data.length < pageSize) {
      return games
    }
  }
}
