export type GameGenre = 'RPG' | 'Action' | 'Strategy' | 'Racing' | 'Adventure'
export type GameStatus = 'available' | 'preorder' | 'out_of_stock'

export type Game = {
  id: string
  title: string
  description: string
  genre: GameGenre
  platform: string
  price: number
  releaseDate: string
  rating: number
  status: GameStatus
}

export type GameDraft = Omit<Game, 'id'>
