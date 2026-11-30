import { useNavigate } from 'react-router'
import { GameForm } from '../components/GameForm'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { Game } from '../types/game'

type NewGamePageProps = {
  onAdd: (game: Game) => string
  platformResource: PlatformResource
}

export function NewGamePage({ onAdd, platformResource }: NewGamePageProps) {
  const navigate = useNavigate()

  function handleSave(game: Game) {
    const id = onAdd(game)
    navigate(`/games/${id}`)
  }

  return (
    <section>
      <p className="eyebrow">Новая запись</p>
      <h1>Добавление игры</h1>
      <p className="page-description">
        Платформа выбирается из справочника Supabase.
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
