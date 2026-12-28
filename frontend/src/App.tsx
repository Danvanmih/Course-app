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
import { SummaryPage } from './pages/SummaryPage'
import './App.css'

export default function App() {
  const auth = useAuth()
  const platformResource = usePlatforms()
  const session = auth.status === 'authenticated' ? auth.session : null

  return (
    <Routes>
      <Route element={<AppLayout auth={auth} />}>
        <Route index element={<Navigate to="/games" replace />} />
        <Route path="auth" element={<AuthPage auth={auth} />} />

        <Route element={<RequireAuth auth={auth} />}>
          <Route path="games" element={<GamesPage platformResource={platformResource} />} />
          <Route
            path="games/new"
            element={session && <NewGamePage session={session} platformResource={platformResource} />}
          />
          <Route path="games/:id/edit" element={<EditGamePage platformResource={platformResource} />} />
          <Route path="games/:id" element={<GameDetailsPage />} />
          <Route path="summary" element={session && <SummaryPage session={session} />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
