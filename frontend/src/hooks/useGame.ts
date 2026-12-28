import { useEffect, useState } from 'react'
import { getGame } from '../services/games'
import type { Game } from '../types/game'

export type GameResource =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error'; error: string }
  | { status: 'success'; game: Game }

export function useGame(id: string): { resource: GameResource; retry: () => void } {
  const [resource, setResource] = useState<GameResource>({ status: 'loading' })
  const [requestNumber, setRequestNumber] = useState(0)

  useEffect(() => {
    let active = true

    async function loadGame() {
      setResource({ status: 'loading' })

      try {
        const game = await getGame(id)

        if (active) {
          setResource(game ? { status: 'success', game } : { status: 'missing' })
        }
      } catch (reason) {
        if (active) {
          setResource({
            status: 'error',
            error: reason instanceof Error ? reason.message : 'Не удалось загрузить игру.',
          })
        }
      }
    }

    void loadGame()

    return () => {
      active = false
    }
  }, [id, requestNumber])

  function retry() {
    setRequestNumber((value) => value + 1)
  }

  return { resource, retry }
}
