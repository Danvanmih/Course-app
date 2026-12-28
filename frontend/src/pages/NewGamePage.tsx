import { useNavigate } from 'react-router'
import { GameForm } from '../components/GameForm'
import type { PlatformResource } from '../hooks/usePlatforms'
import { createGame } from '../services/games'
import type { GameDraft } from '../types/game'

export function NewGamePage({ platformResource }: { platformResource: PlatformResource }) {
  const navigate = useNavigate()

  async function handleSave(draft: GameDraft) {
    const created = await createGame(draft)
    navigate(`/games/${created.id}`)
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
