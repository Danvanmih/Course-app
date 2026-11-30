import { Link, useNavigate, useParams } from 'react-router'
import { GameForm } from '../components/GameForm'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { Game } from '../types/game'

type EditGamePageProps = {
  games: Game[]
  onUpdate: (game: Game) => void
  platformResource: PlatformResource
}

export function EditGamePage({
  games,
  onUpdate,
  platformResource,
}: EditGamePageProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const game = games.find((item) => item.id === id)

  if (!game) {
    return (
      <section className="message-page">
        <h1>Игра не найдена</h1>
        <Link className="button" to="/games">К списку игр</Link>
      </section>
    )
  }

  function handleSave(updatedGame: Game) {
    onUpdate(updatedGame)
    navigate(`/games/${updatedGame.id}`)
  }

  return (
    <section>
      <p className="eyebrow">Редактирование</p>
      <h1>{game.title}</h1>

      <GameForm
        key={game.id}
        game={game}
        buttonText="Сохранить"
        onSave={handleSave}
        onCancel={() => navigate(`/games/${game.id}`)}
        platformResource={platformResource}
      />
    </section>
  )
}
