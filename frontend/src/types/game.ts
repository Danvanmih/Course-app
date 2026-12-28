export type GameGenre = 'RPG' | 'Action' | 'Strategy' | 'Racing' | 'Adventure'
export type GameStatus = 'available' | 'preorder' | 'out_of_stock'

export type Game = {
  id: string
  title: string
  description: string
  genre: GameGenre
  platform: string
  platformName: string
  price: number
  releaseDate: string
  rating: number | null
  status: GameStatus
}

// Название платформы приходит из связанной таблицы, поэтому форма его не отправляет.
export type GameDraft = Omit<Game, 'id' | 'platformName'>

export const gameStatusLabels: Record<GameStatus, string> = {
  available: 'В наличии',
  preorder: 'Предзаказ',
  out_of_stock: 'Нет в наличии',
}

export function formatRating(rating: number | null): string {
  return rating === null ? 'нет оценки' : `${rating.toFixed(1)} / 5`
}
