import { supabase } from '../lib/supabase'
import type { Game, GameDraft, GameGenre, GameStatus } from '../types/game'

type GameRow = {
  id: string
  owner_id: string
  platform_id: string
  title: string
  description: string
  genre: GameGenre
  price: number
  release_date: string
  rating: number | null
  status: GameStatus
  created_at: string
}

const gameColumns = [
  'id',
  'owner_id',
  'platform_id',
  'title',
  'description',
  'genre',
  'price',
  'release_date',
  'rating',
  'status',
  'created_at',
].join(', ')

function fromRow(row: GameRow): Game {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    genre: row.genre,
    platform: row.platform_id,
    price: Number(row.price),
    releaseDate: row.release_date,
    rating: row.rating === null ? 1 : Number(row.rating),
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

export async function getGames(): Promise<Game[]> {
  const { data, error } = await supabase
    .from('games')
    .select(gameColumns)
    .order('created_at', { ascending: false })
    .overrideTypes<GameRow[], { merge: false }>()

  if (error) {
    throw new Error(`Не удалось загрузить игры: ${error.message}`)
  }

  return data.map(fromRow)
}

export async function createGame(draft: GameDraft): Promise<Game> {
  const { data, error } = await supabase
    .from('games')
    .insert(toWrite(draft))
    .select(gameColumns)
    .single()
    .overrideTypes<GameRow, { merge: false }>()

  if (error) {
    throw new Error(`Не удалось создать игру: ${error.message}`)
  }

  return fromRow(data)
}

export async function updateGame(id: string, draft: GameDraft): Promise<void> {
  const { error } = await supabase
    .from('games')
    .update(toWrite(draft))
    .eq('id', id)

  if (error) {
    throw new Error(`Не удалось изменить игру: ${error.message}`)
  }
}

export async function deleteGame(id: string): Promise<void> {
  const { error } = await supabase
    .from('games')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(`Не удалось удалить игру: ${error.message}`)
  }
}
