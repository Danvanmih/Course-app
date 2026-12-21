import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { Game } from '../types/game'

type GameLoadStatus = 'idle' | 'loading' | 'success' | 'error'

type GameDetailsPageProps = {
  games: Game[]
  gamesStatus: GameLoadStatus
  gamesError: string
  onDelete: (id: string) => Promise<void>
  platformResource: PlatformResource
}

const statusLabels: Record<Game['status'], string> = {
  available: 'В наличии',
  preorder: 'Предзаказ',
  out_of_stock: 'Нет в наличии',
}

export function GameDetailsPage({
  games,
  gamesStatus,
  gamesError,
  onDelete,
  platformResource,
}: GameDetailsPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [deletePending, setDeletePending] = useState(false)
  const [deleteError, setDeleteError] = useState('')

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
        <p className="eyebrow">Ошибка</p>
        <h1>Игра не найдена</h1>
        <p>Запись недоступна или не принадлежит текущему пользователю.</p>
        <Link className="button" to="/games">К списку игр</Link>
      </section>
    )
  }

  const currentGame = game
  const platformName =
    platformResource.platforms.find((item) => item.id === currentGame.platform)?.name ?? currentGame.platform

  async function handleDelete() {
    if (!window.confirm(`Удалить игру «${currentGame.title}»?`)) {
      return
    }

    try {
      setDeletePending(true)
      setDeleteError('')
      await onDelete(currentGame.id)
      navigate('/games')
    } catch (reason) {
      setDeleteError(reason instanceof Error ? reason.message : 'Не удалось удалить игру.')
    } finally {
      setDeletePending(false)
    }
  }

  return (
    <section>
      <Link className="back-link" to="/games">← К списку игр</Link>

      {deleteError && <p className="form-error">{deleteError}</p>}

      <div className="details-card">
        <div className="details-card__heading">
          <div>
            <p className="eyebrow">{currentGame.genre}</p>
            <h1>{currentGame.title}</h1>
          </div>
          <strong className="details-card__price">${currentGame.price.toFixed(2)}</strong>
        </div>

        <p className="details-card__description">{currentGame.description}</p>

        <dl className="details-grid">
          <div><dt>Жанр</dt><dd>{currentGame.genre}</dd></div>
          <div><dt>Платформа</dt><dd>{platformName}</dd></div>
          <div><dt>Дата выхода</dt><dd>{currentGame.releaseDate}</dd></div>
          <div><dt>Рейтинг</dt><dd>{currentGame.rating.toFixed(1)} / 5</dd></div>
          <div><dt>Статус</dt><dd>{statusLabels[currentGame.status]}</dd></div>
          <div><dt>ID</dt><dd>{currentGame.id}</dd></div>
        </dl>

        <div className="details-actions">
          <Link className="button button--secondary" to={`/games/${currentGame.id}/edit`}>Редактировать</Link>
          <button className="button button--danger" type="button" onClick={handleDelete} disabled={deletePending}>
            {deletePending ? 'Удаление...' : 'Удалить'}
          </button>
        </div>
      </div>
    </section>
  )
}
