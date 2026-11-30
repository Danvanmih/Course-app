import { Link, useNavigate, useParams } from 'react-router'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { Game } from '../types/game'

type GameDetailsPageProps = {
  games: Game[]
  onDelete: (id: string) => void
  platformResource: PlatformResource
}

const statusLabels: Record<Game['status'], string> = {
  available: 'В наличии',
  preorder: 'Предзаказ',
  out_of_stock: 'Нет в наличии',
}

export function GameDetailsPage({ games, onDelete, platformResource }: GameDetailsPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()

  const game = games.find((item) => item.id === id)

  if (!game) {
    return (
      <section className="message-page">
        <p className="eyebrow">Ошибка</p>
        <h1>Игра не найдена</h1>
        <p>В каталоге нет игры с идентификатором «{id}».</p>
        <Link className="button" to="/games">К списку игр</Link>
      </section>
    )
  }

  const currentGame = game
  const platformName =
    platformResource.platforms.find((item) => item.id === game.platform)?.name ?? game.platform

  function handleDelete() {
    if (window.confirm(`Удалить игру «${currentGame.title}»?`)) {
      onDelete(currentGame.id)
      navigate('/games')
    }
  }

  return (
    <section>
      <Link className="back-link" to="/games">← К списку игр</Link>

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
          <div><dt>Платформа</dt><dd>{platformName}</dd></div>
          <div><dt>Дата выхода</dt><dd>{game.releaseDate}</dd></div>
          <div><dt>Рейтинг</dt><dd>{game.rating.toFixed(1)} / 5</dd></div>
          <div><dt>Статус</dt><dd>{statusLabels[game.status]}</dd></div>
          <div><dt>ID</dt><dd>{game.id}</dd></div>
        </dl>

        <div className="details-actions">
          <Link className="button button--secondary" to={`/games/${game.id}/edit`}>Редактировать</Link>
          <button className="button button--danger" type="button" onClick={handleDelete}>Удалить</button>
        </div>
      </div>
    </section>
  )
}
