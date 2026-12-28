import { Link } from 'react-router'

export function NoGames() {
  return (
    <div className="empty-state">
      <h2>У вас пока нет игр</h2>
      <p>Добавьте первую игру, и она появится в этом списке.</p>
      <Link className="button" to="/games/new">Добавить первую игру</Link>
    </div>
  )
}

export function NoMatches({ onReset }: { onReset: () => void }) {
  return (
    <div className="empty-state">
      <h2>Совпадений нет</h2>
      <p>Ни одна игра не подходит под выбранные фильтры.</p>
      <button className="button button--secondary" type="button" onClick={onReset}>
        Сбросить фильтры
      </button>
    </div>
  )
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="message-page" role="alert">
      <p className="form-error">{message}</p>
      <button className="button button--secondary" type="button" onClick={onRetry}>
        Повторить запрос
      </button>
    </div>
  )
}

export function GameMissing() {
  return (
    <section className="message-page">
      <p className="eyebrow">Ошибка</p>
      <h1>Игра не найдена</h1>
      <p>Запись удалена или не принадлежит текущему пользователю.</p>
      <Link className="button" to="/games">К списку игр</Link>
    </section>
  )
}
