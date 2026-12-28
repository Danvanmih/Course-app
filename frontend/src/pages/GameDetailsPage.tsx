import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { GameMissing, LoadError } from '../components/GamesState'
import { useGame } from '../hooks/useGame'
import { deleteGame } from '../services/games'
import { formatRating, gameStatusLabels } from '../types/game'

export function GameDetailsPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { resource, retry } = useGame(id)
  const [deletePending, setDeletePending] = useState(false)
  const [deleteError, setDeleteError] = useState('')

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

  async function handleDelete() {
    if (!window.confirm(`Удалить игру «${game.title}»?`)) {
      return
    }

    try {
      setDeletePending(true)
      setDeleteError('')
      await deleteGame(game.id)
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

      {deleteError && <p className="form-error" role="alert">{deleteError}</p>}

      <div className="details-card">
        <div className="details-card__heading">
          <div>
            <p className="eyebrow">{game.genre}</p>
            <h1>{game.title}</h1>
          </div>
          <strong className="details-card__price">${game.price.toFixed(2)}</strong>
        </div>

        <p className="details-card__description">{game.description}</p>

        <dl className="details-grid">
          <div><dt>Жанр</dt><dd>{game.genre}</dd></div>
          <div><dt>Платформа</dt><dd>{game.platformName}</dd></div>
          <div><dt>Дата выхода</dt><dd>{game.releaseDate}</dd></div>
          <div><dt>Рейтинг</dt><dd>{formatRating(game.rating)}</dd></div>
          <div><dt>Статус</dt><dd>{gameStatusLabels[game.status]}</dd></div>
          <div><dt>ID</dt><dd>{game.id}</dd></div>
        </dl>

        <div className="details-actions">
          <Link className="button button--secondary" to={`/games/${game.id}/edit`}>Редактировать</Link>
          <button className="button button--danger" type="button" onClick={handleDelete} disabled={deletePending}>
            {deletePending ? 'Удаление...' : 'Удалить'}
          </button>
        </div>
      </div>
    </section>
  )
}
