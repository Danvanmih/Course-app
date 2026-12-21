import { useNavigate } from 'react-router'
import { GameForm } from '../components/GameForm'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { GameDraft } from '../types/game'

type NewGamePageProps = {
  onAdd: (game: GameDraft) => Promise<string>
  platformResource: PlatformResource
}

export function NewGamePage({ onAdd, platformResource }: NewGamePageProps) {
  const navigate = useNavigate()

  async function handleSave(game: GameDraft) {
    const id = await onAdd(game)
    navigate(`/games/${id}`)
  }

  return (
    <section>
      <p className="eyebrow">Новая запись</p>
      <h1>Добавление игры</h1>
      <p className="page-description">
        После сохранения игра записывается в Supabase и принадлежит текущему пользователю.
      </p>

      <GameForm
        buttonText="Добавить игру"
        onSave={handleSave}
        onCancel={() => navigate('/games')}
        platformResource={platformResource}
      />
    </section>
  )
}
