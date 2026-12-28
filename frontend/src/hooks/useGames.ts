import { useEffect, useState } from 'react'
import { getGames, type GameFilters } from '../services/games'
import type { Game } from '../types/game'

export type GamesResource = {
  games: Game[]
  status: 'loading' | 'success' | 'error'
  error: string
  retry: () => void
}

export function useGames(filters: GameFilters): GamesResource {
  const [games, setGames] = useState<Game[]>([])
  const [status, setStatus] = useState<GamesResource['status']>('loading')
  const [error, setError] = useState('')
  const [requestNumber, setRequestNumber] = useState(0)

  useEffect(() => {
    let active = true

    async function loadGames() {
      setStatus('loading')
      setError('')

      try {
        const data = await getGames(filters)

        // Ответ на устаревший набор фильтров не должен заменить новый.
        if (active) {
          setGames(data)
          setStatus('success')
        }
      } catch (reason) {
        if (active) {
          setGames([])
          setStatus('error')
          setError(reason instanceof Error ? reason.message : 'Не удалось загрузить игры.')
        }
      }
    }

    void loadGames()

    return () => {
      active = false
    }
  }, [filters, requestNumber])

  function retry() {
    setRequestNumber((value) => value + 1)
  }

  return { games, status, error, retry }
}
