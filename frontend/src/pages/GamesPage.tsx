import { useState } from 'react'
import { Link } from 'react-router'
import { GameCard } from '../components/GameCard'
import { GameFiltersForm } from '../components/GameFiltersForm'
import { LoadError, NoGames, NoMatches } from '../components/GamesState'
import { useGames } from '../hooks/useGames'
import type { PlatformResource } from '../hooks/usePlatforms'
import { emptyGameFilters, hasActiveFilters, type GameFilters } from '../services/games'

export function GamesPage({ platformResource }: { platformResource: PlatformResource }) {
  const [appliedFilters, setAppliedFilters] = useState<GameFilters>(emptyGameFilters)
  // Новый key пересоздаёт форму, чтобы внешний сброс очистил и её черновик.
  const [formVersion, setFormVersion] = useState(0)
  const { games, status, error, retry } = useGames(appliedFilters)

  const hasFilters = hasActiveFilters(appliedFilters)

  function resetFilters() {
    setAppliedFilters(emptyGameFilters)
    setFormVersion((value) => value + 1)
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Мои игры</p>
          <h1>Игровой магазин</h1>
          <p className="page-description">
            Личный каталог: поиск и фильтры выполняет база данных.
          </p>
        </div>
        <Link className="button" to="/games/new">Добавить игру</Link>
      </div>

      <GameFiltersForm
        key={formVersion}
        initial={appliedFilters}
        pending={status === 'loading'}
        platformResource={platformResource}
        onApply={setAppliedFilters}
      />

      <div className="reference-panel">
        {platformResource.status === 'loading' && <span>Загрузка справочника платформ...</span>}
        {platformResource.status === 'error' && (
          <span role="alert">Справочник платформ недоступен: {platformResource.error}</span>
        )}
        {platformResource.status === 'success' && (
          <span>
            {platformResource.platforms.length === 0
              ? 'Справочник платформ пуст.'
              : `Платформ в справочнике: ${platformResource.platforms.length}.`}
          </span>
        )}
        {platformResource.status !== 'loading' && (
          <button className="text-button" type="button" onClick={platformResource.retry}>
            Обновить справочник
          </button>
        )}
      </div>

      {status === 'loading' && <p role="status">Загрузка игр...</p>}

      {status === 'error' && <LoadError message={error} onRetry={retry} />}

      {status === 'success' && games.length === 0 && (
        hasFilters ? <NoMatches onReset={resetFilters} /> : <NoGames />
      )}

      {games.length > 0 && (
        <div className={status === 'loading' ? 'game-list game-list--stale' : 'game-list'}>
          {games.map((game) => <GameCard key={game.id} game={game} />)}
        </div>
      )}
    </section>
  )
}
