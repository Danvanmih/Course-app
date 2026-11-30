import { Link } from 'react-router'
import type { Game } from '../types/game'

type GameCardProps = {
  game: Game
  platformName: string
}

const statusLabels: Record<Game['status'], string> = {
  available: 'В наличии',
  preorder: 'Предзаказ',
  out_of_stock: 'Нет в наличии',
}

export function GameCard({ game, platformName }: GameCardProps) {
  return (
    <article className="game-card">
      <div className="game-card__top">
        <span className="game-card__genre">{game.genre}</span>
        <span className={`status status--${game.status}`}>{statusLabels[game.status]}</span>
      </div>

      <h2>
        <Link to={`/games/${game.id}`}>{game.title}</Link>
      </h2>
      <p>{game.description}</p>

      <div className="game-card__meta">
        <span>{platformName}</span>
        <span>Рейтинг: {game.rating.toFixed(1)}</span>
      </div>

      <div className="game-card__footer">
        <strong>${game.price.toFixed(2)}</strong>
        <Link className="button button--secondary" to={`/games/${game.id}`}>
          Подробнее
        </Link>
      </div>
    </article>
  )
}
