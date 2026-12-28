import { Link } from 'react-router'
import { formatRating, gameStatusLabels, type Game } from '../types/game'

export function GameCard({ game }: { game: Game }) {
  return (
    <article className="game-card">
      <div className="game-card__top">
        <span className="game-card__genre">{game.genre}</span>
        <span className={`status status--${game.status}`}>{gameStatusLabels[game.status]}</span>
      </div>

      <h2>
        <Link to={`/games/${game.id}`}>{game.title}</Link>
      </h2>
      <p>{game.description}</p>

      <div className="game-card__meta">
        <span>{game.platformName}</span>
        <span>Рейтинг: {formatRating(game.rating)}</span>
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
