import { supabase } from '../lib/supabase'
import type { Game, GameDraft, GameGenre, GameStatus } from '../types/game'
import { apiFetch } from './api'

type GameRow = {
  id: string
  platform_id: string
  title: string
  description: string
  genre: GameGenre
  price: number
  release_date: string
  rating: number | null
  status: GameStatus
  created_at: string
  platform: { id: string; name: string } | null
}

// 'all' и пустая строка - только состояния интерфейса, в запрос они не попадают.
export type GameFilters = {
  search: string
  status: GameStatus | 'all'
  platformId: string
}

export const emptyGameFilters: GameFilters = {
  search: '',
  status: 'all',
  platformId: 'all',
}

export const maxSearchLength = 100

const gameColumns = `
  id, platform_id, title, description, genre, price,
  release_date, rating, status, created_at,
  platform:platforms!games_platform_id_fkey ( id, name )
`

type RequestError = { code?: string; message: string }

function toError(action: string, error: RequestError): Error {
  if (/failed to fetch|networkerror|load failed|fetch failed/i.test(error.message)) {
    return new Error(`${action}: нет связи с сервером. Проверьте сеть и повторите попытку.`)
  }

  switch (error.code) {
    case '23503':
      return new Error(
        `${action}: выбранной платформы больше нет в справочнике. Обновите справочник и выберите другую.`,
      )
    case '23514':
      return new Error(`${action}: база отклонила значения полей. Проверьте название, цену и рейтинг.`)
    case '42501':
      return new Error(`${action}: недостаточно прав на эту запись.`)
    default:
      return new Error(`${action}: ${error.message}`)
  }
}

function fromRow(row: GameRow): Game {
  // platform_id обязателен, поэтому отсутствие платформы - ошибка данных или запроса.
  if (!row.platform) {
    throw new Error(`У игры «${row.title}» не найдена связанная платформа.`)
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    genre: row.genre,
    platform: row.platform_id,
    platformName: row.platform.name,
    price: Number(row.price),
    releaseDate: row.release_date,
    rating: row.rating === null ? null : Number(row.rating),
    status: row.status,
  }
}

function toWrite(draft: GameDraft) {
  return {
    platform_id: draft.platform,
    title: draft.title.trim(),
    description: draft.description.trim(),
    genre: draft.genre,
    price: draft.price,
    release_date: draft.releaseDate,
    rating: draft.rating,
    status: draft.status,
  }
}

export function hasActiveFilters(filters: GameFilters): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.platformId !== 'all'
  )
}

// В LIKE символы % и _ - шаблоны, поэтому для буквального поиска их экранируем.
// Символ * PostgREST сам превращает в %, экранировать его нельзя: заменяем на "любой один символ".
function toLikePattern(text: string): string {
  const escaped = text.replace(/[\\%_]/g, '\\$&').replaceAll('*', '_')
  return `%${escaped}%`
}

export async function getGames(filters: GameFilters): Promise<Game[]> {
  let query = supabase.from('games').select(gameColumns)

  const search = filters.search.trim().slice(0, maxSearchLength)

  if (search !== '') {
    query = query.ilike('title', toLikePattern(search))
  }

  if (filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }

  if (filters.platformId !== 'all') {
    query = query.eq('platform_id', filters.platformId)
  }

  const { data, error } = await query
    .order('created_at', { ascending: false })
    .overrideTypes<GameRow[], { merge: false }>()

  if (error) {
    throw toError('Не удалось загрузить игры', error)
  }

  return data.map(fromRow)
}

const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

// null означает, что записи нет или RLS её не показывает.
export async function getGame(id: string): Promise<Game | null> {
  if (!uuidPattern.test(id)) {
    return null
  }

  const { data, error } = await supabase
    .from('games')
    .select(gameColumns)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<GameRow, { merge: false }>()

  if (error) {
    throw toError('Не удалось загрузить игру', error)
  }

  return data ? fromRow(data) : null
}

// Создание идёт через собственный API: он проверяет пользователя и поля формы.
export async function createGameViaApi(draft: GameDraft, accessToken: string): Promise<Game> {
  const { platform, ...rest } = draft
  const row = await apiFetch<GameRow>('/api/games', accessToken, {
    method: 'POST',
    body: { platformId: platform, ...rest },
  })

  return fromRow(row)
}

export async function updateGame(id: string, draft: GameDraft): Promise<Game> {
  const { data, error } = await supabase
    .from('games')
    .update(toWrite(draft))
    .eq('id', id)
    .select(gameColumns)
    .maybeSingle()
    .overrideTypes<GameRow, { merge: false }>()

  if (error) {
    throw toError('Не удалось изменить игру', error)
  }

  // Для чужой строки RLS не возвращает ошибку, а просто меняет ноль строк.
  if (!data) {
    throw new Error('Не удалось изменить игру: запись не найдена или недоступна.')
  }

  return fromRow(data)
}

export async function deleteGame(id: string): Promise<void> {
  const { data, error } = await supabase
    .from('games')
    .delete()
    .eq('id', id)
    .select('id')

  if (error) {
    if (error.code === '23503') {
      throw new Error('Нельзя удалить игру: сначала удалите связанные с ней записи.')
    }

    throw toError('Не удалось удалить игру', error)
  }

  if (data.length === 0) {
    throw new Error('Не удалось удалить игру: запись не найдена или недоступна.')
  }
}
