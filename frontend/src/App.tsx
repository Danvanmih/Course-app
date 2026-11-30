import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './app/AppLayout'
import { games as initialGames } from './data/games'
import { usePlatforms } from './hooks/usePlatforms'
import { EditGamePage } from './pages/EditGamePage'
import { GameDetailsPage } from './pages/GameDetailsPage'
import { GamesPage } from './pages/GamesPage'
import { NewGamePage } from './pages/NewGamePage'
import { NotFoundPage } from './pages/NotFoundPage'
import type { Game } from './types/game'
import './App.css'

export default function App() {
  const [games, setGames] = useState<Game[]>(initialGames)

  const platformResource = usePlatforms()

  function addGame(game: Game) {
    const newGame = {
      ...game,
      id: `g${Date.now()}`,
    }

    setGames((currentGames) => [...currentGames, newGame])
    return newGame.id
  }

  function updateGame(game: Game) {
    setGames((currentGames) =>
      currentGames.map((item) => (item.id === game.id ? game : item)),
    )
  }

  function deleteGame(id: string) {
    setGames((currentGames) => currentGames.filter((item) => item.id !== id))
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/games" replace />} />
        <Route
          path="games"
          element={<GamesPage games={games} platformResource={platformResource} />}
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
              onUpdate={updateGame}
              platformResource={platformResource}
            />
          }
        />
        <Route
          path="games/:id"
          element={<GameDetailsPage games={games} onDelete={deleteGame} platformResource={platformResource} />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
