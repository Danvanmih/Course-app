import { useState } from 'react'
import { Link } from 'react-router'
import { GameCard } from '../components/GameCard'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { Game } from '../types/game'

type GameLoadStatus = 'idle' | 'loading' | 'success' | 'error'

type GamesPageProps = {
  games: Game[]
  gamesStatus: GameLoadStatus
  gamesError: string
  onRetryGames: () => void
  platformResource: PlatformResource
}

export function GamesPage({
  games,
  gamesStatus,
  gamesError,
  onRetryGames,
  platformResource,
}: GamesPageProps) {
  const [search, setSearch] = useState('')

  const filteredGames = games.filter((game) =>
    game.title.toLowerCase().includes(search.toLowerCase()),
  )

  function getPlatformName(id: string) {
    return platformResource.platforms.find((item) => item.id === id)?.name ?? id
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Мои игры</p>
          <h1>Игровой магазин</h1>
          <p className="page-description">
            В ЛР №6 игры загружаются из Supabase и доступны только владельцу аккаунта.
          </p>
        </div>
        <Link className="button" to="/games/new">Добавить игру</Link>
      </div>

      <div className="reference-panel">
        <strong>Справочник платформ из Supabase</strong>

        {platformResource.status === 'loading' && <p>Загрузка платформ...</p>}

        {platformResource.status === 'error' && (
          <>
            <p>Ошибка загрузки: {platformResource.error}</p>
            <button className="button button--secondary" type="button" onClick={platformResource.retry}>
              Повторить запрос
            </button>
          </>
        )}

        {platformResource.status === 'success' && platformResource.platforms.length === 0 && (
          <>
            <p>Таблица platforms вернула пустой список.</p>
            <button className="button button--secondary" type="button" onClick={platformResource.retry}>
              Повторить запрос
            </button>
          </>
        )}

        {platformResource.status === 'success' && platformResource.platforms.length > 0 && (
          <>
            <ul className="platform-list">
              {platformResource.platforms.map((platform) => (
                <li key={platform.id}>{platform.name} <code>{platform.id}</code></li>
              ))}
            </ul>
            <button className="button button--secondary" type="button" onClick={platformResource.retry}>
              Обновить справочник
            </button>
          </>
        )}
      </div>

      <div className="filter-panel">
        <label htmlFor="search">Фильтр по названию</label>
        <input
          id="search"
          type="search"
          placeholder="Введите название"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {(gamesStatus === 'idle' || gamesStatus === 'loading') && (
        <p role="status" className="message-page">Загрузка личных игр...</p>
      )}

      {gamesStatus === 'error' && (
        <div className="message-page">
          <p className="form-error">{gamesError}</p>
          <button className="button button--secondary" type="button" onClick={onRetryGames}>
            Повторить загрузку
          </button>
        </div>
      )}

      {gamesStatus === 'success' && filteredGames.length === 0 && (
        <p className="empty-state">
          {games.length === 0 ? 'У вас пока нет сохранённых игр.' : 'Игры не найдены.'}
        </p>
      )}

      {gamesStatus === 'success' && filteredGames.length > 0 && (
        <div className="game-list">
          {filteredGames.map((game) => (
            <GameCard key={game.id} game={game} platformName={getPlatformName(game.platform)} />
          ))}
        </div>
      )}
    </section>
  )
}
