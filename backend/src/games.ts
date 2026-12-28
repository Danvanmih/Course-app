import type { SupabaseClient } from '@supabase/supabase-js'
import { isCalendarDate } from './dates.js'
import { badRequest, mapSupabaseError, type FieldErrors } from './errors.js'

const genres = ['RPG', 'Action', 'Strategy', 'Racing', 'Adventure'] as const
export const gameStatuses = ['available', 'preorder', 'out_of_stock'] as const
const serverFields = ['id', 'owner_id', 'ownerId', 'created_at', 'createdAt']

export type GameStatus = (typeof gameStatuses)[number]

export type CreateGameInput = {
  platformId: string
  title: string
  description: string
  genre: (typeof genres)[number]
  price: number
  releaseDate: string
  rating: number | null
  status: GameStatus
}

function isNumberIn(value: unknown, min: number, max: number, decimals: number): value is number {
  return (
    typeof value === 'number' &&
    value >= min &&
    value <= max &&
    Number(value.toFixed(decimals)) === value
  )
}

export function parseCreateGame(value: unknown): CreateGameInput {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw badRequest('Тело запроса должно быть объектом')
  }

  const body = value as Record<string, unknown>
  const forbidden = serverFields.find((name) => name in body)

  if (forbidden) {
    throw badRequest(`Поле ${forbidden} назначает сервер, передавать его нельзя`)
  }

  const fields: FieldErrors = {}

  function text(name: string, min: number, max: number): string {
    const raw = body[name]
    const result = typeof raw === 'string' ? raw.trim() : ''

    if (result.length < min || result.length > max) {
      fields[name] = `Нужен текст от ${min} до ${max} символов`
    }

    return result
  }

  const platformId = text('platformId', 1, 100)
  const title = text('title', 2, 100)
  const description = text('description', 1, 2000)
  const genre = genres.find((item) => item === body.genre)
  const status = gameStatuses.find((item) => item === body.status)
  const { price, releaseDate } = body
  const rating = body.rating ?? null

  if (!genre) fields.genre = `Допустимы: ${genres.join(', ')}`
  if (!status) fields.status = `Допустимы: ${gameStatuses.join(', ')}`

  const priceOk = isNumberIn(price, 0.01, 99_999_999.99, 2)
  const dateOk = isCalendarDate(releaseDate)
  const ratingOk = rating === null || isNumberIn(rating, 1, 5, 1)

  if (!priceOk) fields.price = 'Нужно число больше нуля, не более двух знаков после запятой'
  if (!dateOk) fields.releaseDate = 'Нужна существующая дата YYYY-MM-DD'
  if (!ratingOk) fields.rating = 'Нужно число от 1 до 5 с шагом 0,1 или null'

  if (!genre || !status || !priceOk || !dateOk || !ratingOk || Object.keys(fields).length > 0) {
    throw badRequest('Проверьте поля формы', fields)
  }

  return { platformId, title, description, genre, price, releaseDate, rating, status }
}

const gameColumns = `
  id, platform_id, title, description, genre, price,
  release_date, rating, status, created_at,
  platform:platforms!games_platform_id_fkey ( id, name )
`

export async function insertGame(client: SupabaseClient, userId: string, input: CreateGameInput) {
  const { data, error } = await client
    .from('games')
    .insert({
      // Владелец берётся из проверенного токена, политика WITH CHECK сверяет его ещё раз.
      owner_id: userId,
      platform_id: input.platformId,
      title: input.title,
      description: input.description,
      genre: input.genre,
      price: input.price,
      release_date: input.releaseDate,
      rating: input.rating,
      status: input.status,
    })
    .select(gameColumns)
    .single()

  if (error) {
    throw mapSupabaseError(error)
  }

  return data
}
