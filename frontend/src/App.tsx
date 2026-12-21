import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './app/AppLayout'
import { RequireAuth } from './components/RequireAuth'
import { useAuth } from './hooks/useAuth'
import { usePlatforms } from './hooks/usePlatforms'
import { AuthPage } from './pages/AuthPage'
import { EditGamePage } from './pages/EditGamePage'
import { GameDetailsPage } from './pages/GameDetailsPage'
import { GamesPage } from './pages/GamesPage'
import { NewGamePage } from './pages/NewGamePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { createGame, deleteGame, getGames, updateGame } from './services/games'
import type { Game, GameDraft } from './types/game'
import './App.css'

type GamesStatus = 'idle' | 'loading' | 'success' | 'error'

export default function App() {
  const auth = useAuth()
  const platformResource = usePlatforms()
  const [games, setGames] = useState<Game[]>([])
  const [gamesStatus, setGamesStatus] = useState<GamesStatus>('idle')
  const [gamesError, setGamesError] = useState('')
  const [gamesRequestNumber, setGamesRequestNumber] = useState(0)

  const userId = auth.status === 'authenticated' ? auth.session.user.id : null

  useEffect(() => {
    let active = true

    async function loadGames() {
      if (!userId) {
        setGames([])
        setGamesStatus('idle')
        setGamesError('')
        return
      }

      setGames([])
      setGamesStatus('loading')
      setGamesError('')

      try {
        const data = await getGames()

        if (!active) {
          return
        }

        setGames(data)
        setGamesStatus('success')
      } catch (reason) {
        if (!active) {
          return
        }

        setGames([])
        setGamesStatus('error')
        setGamesError(reason instanceof Error ? reason.message : 'Не удалось загрузить игры.')
      }
    }

    void loadGames()

    return () => {
      active = false
    }
  }, [userId, gamesRequestNumber])

  async function refreshGames() {
    const data = await getGames()
    setGames(data)
    setGamesStatus('success')
    setGamesError('')
  }

  function retryGames() {
    setGamesRequestNumber((value) => value + 1)
  }

  async function addGame(game: GameDraft): Promise<string> {
    const created = await createGame(game)
    await refreshGames()
    return created.id
  }

  async function saveGame(id: string, game: GameDraft): Promise<void> {
    await updateGame(id, game)
    await refreshGames()
  }

  async function removeGame(id: string): Promise<void> {
    await deleteGame(id)
    await refreshGames()
  }

  return (
    <Routes>
      <Route element={<AppLayout auth={auth} />}>
        <Route index element={<Navigate to="/games" replace />} />
        <Route path="auth" element={<AuthPage auth={auth} />} />

        <Route element={<RequireAuth auth={auth} />}>
          <Route
            path="games"
            element={
              <GamesPage
                games={games}
                gamesStatus={gamesStatus}
                gamesError={gamesError}
                onRetryGames={retryGames}
                platformResource={platformResource}
              />
            }
          />
          <Route
            path="games/new"
            element={<NewGamePage onAdd={addGame} platformResource={platformResource} />}
          />
          <Route
            path="games/:id/edit"
            element={
              <EditGamePage
                games={games}
                gamesStatus={gamesStatus}
                gamesError={gamesError}
                onUpdate={saveGame}
                platformResource={platformResource}
              />
            }
          />
          <Route
            path="games/:id"
            element={
              <GameDetailsPage
                games={games}
                gamesStatus={gamesStatus}
                gamesError={gamesError}
                onDelete={removeGame}
                platformResource={platformResource}
              />
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
