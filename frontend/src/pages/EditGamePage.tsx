import { useNavigate, useParams } from 'react-router'
import { GameForm } from '../components/GameForm'
import { GameMissing, LoadError } from '../components/GamesState'
import { useGame } from '../hooks/useGame'
import type { PlatformResource } from '../hooks/usePlatforms'
import { updateGame } from '../services/games'
import type { GameDraft } from '../types/game'

export function EditGamePage({ platformResource }: { platformResource: PlatformResource }) {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { resource, retry } = useGame(id)

  if (resource.status === 'loading') {
    return <p role="status" className="message-page">Загрузка игры...</p>
  }

  if (resource.status === 'error') {
    return <LoadError message={resource.error} onRetry={retry} />
  }

  if (resource.status === 'missing') {
    return <GameMissing />
  }

  const { game } = resource

  async function handleSave(draft: GameDraft) {
    await updateGame(id, draft)
    navigate(`/games/${id}`)
  }

  return (
    <section>
      <p className="eyebrow">Редактирование</p>
      <h1>{game.title}</h1>

      <GameForm
        key={game.id}
        initial={game}
        buttonText="Сохранить"
        onSave={handleSave}
        onCancel={() => navigate(`/games/${id}`)}
        platformResource={platformResource}
      />
    </section>
  )
}
