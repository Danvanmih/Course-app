import { Link, useNavigate, useParams } from 'react-router'
import { GameForm } from '../components/GameForm'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { Game, GameDraft } from '../types/game'

type GameLoadStatus = 'idle' | 'loading' | 'success' | 'error'

type EditGamePageProps = {
  games: Game[]
  gamesStatus: GameLoadStatus
  gamesError: string
  onUpdate: (id: string, game: GameDraft) => Promise<void>
  platformResource: PlatformResource
}

export function EditGamePage({
  games,
  gamesStatus,
  gamesError,
  onUpdate,
  platformResource,
}: EditGamePageProps) {
  const { id } = useParams()
  const navigate = useNavigate()

  if (gamesStatus === 'idle' || gamesStatus === 'loading') {
    return <p role="status" className="message-page">Загрузка игры...</p>
  }

  if (gamesStatus === 'error') {
    return <p className="form-error">{gamesError}</p>
  }

  const game = games.find((item) => item.id === id)

  if (!game) {
    return (
      <section className="message-page">
        <h1>Игра не найдена</h1>
        <Link className="button" to="/games">К списку игр</Link>
      </section>
    )
  }

  const currentGame = game

  async function handleSave(updatedGame: GameDraft) {
    await onUpdate(currentGame.id, updatedGame)
    navigate(`/games/${currentGame.id}`)
  }

  return (
    <section>
      <p className="eyebrow">Редактирование</p>
      <h1>{currentGame.title}</h1>

      <GameForm
        key={currentGame.id}
        game={currentGame}
        buttonText="Сохранить"
        onSave={handleSave}
        onCancel={() => navigate(`/games/${currentGame.id}`)}
        platformResource={platformResource}
      />
    </section>
  )
}
