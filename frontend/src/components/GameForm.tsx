import { useState, type FormEvent } from 'react'
import type { PlatformResource } from '../hooks/usePlatforms'
import type { Game, GameDraft, GameGenre, GameStatus } from '../types/game'

type GameFormProps = {
  game?: Game
  buttonText: string
  onSave: (game: GameDraft) => Promise<void>
  onCancel: () => void
  platformResource: PlatformResource
}

export function GameForm({
  game,
  buttonText,
  onSave,
  onCancel,
  platformResource,
}: GameFormProps) {
  const [title, setTitle] = useState(game?.title ?? '')
  const [description, setDescription] = useState(game?.description ?? '')
  const [genre, setGenre] = useState<GameGenre>(game?.genre ?? 'Action')
  const [platform, setPlatform] = useState(game?.platform ?? 'pc')
  const [price, setPrice] = useState(game ? String(game.price) : '')
  const [releaseDate, setReleaseDate] = useState(game?.releaseDate ?? '')
  const [rating, setRating] = useState(game ? String(game.rating) : '5')
  const [status, setStatus] = useState<GameStatus>(game?.status ?? 'available')
  const [error, setError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (title.trim() === '') {
      setError('Введите название игры.')
      return
    }

    if (description.trim() === '') {
      setError('Введите описание игры.')
      return
    }

    if (platformResource.status !== 'success' || platformResource.platforms.length === 0) {
      setError('Сначала должен загрузиться справочник платформ.')
      return
    }

    if (!platformResource.platforms.some((item) => item.id === platform)) {
      setError('Выбранная платформа отсутствует в справочнике.')
      return
    }

    const numericPrice = Number(price)

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Цена должна быть больше нуля.')
      return
    }

    if (releaseDate === '') {
      setError('Укажите дату выхода.')
      return
    }

    const numericRating = Number(rating)

    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      setError('Рейтинг должен быть от 1 до 5.')
      return
    }

    setError('')

    try {
      setPending(true)
      setSubmitError('')

      await onSave({
        title: title.trim(),
        description: description.trim(),
        genre,
        platform,
        price: numericPrice,
        releaseDate,
        rating: numericRating,
        status,
      })
    } catch (reason) {
      setSubmitError(
        reason instanceof Error ? reason.message : 'Не удалось сохранить запись.',
      )
    } finally {
      setPending(false)
    }
  }

  const platformsReady =
    platformResource.status === 'success' && platformResource.platforms.length > 0

  return (
    <form className="game-form" onSubmit={handleSubmit} noValidate>
      {error && <p className="form-error">{error}</p>}
      {submitError && <p className="form-error">{submitError}</p>}

      <label>
        Название
        <input value={title} onChange={(event) => setTitle(event.target.value)} disabled={pending} />
      </label>

      <label>
        Описание
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          disabled={pending}
        />
      </label>

      <label>
        Жанр
        <select
          value={genre}
          onChange={(event) => setGenre(event.target.value as GameGenre)}
          disabled={pending}
        >
          <option value="RPG">RPG</option>
          <option value="Action">Action</option>
          <option value="Strategy">Strategy</option>
          <option value="Racing">Racing</option>
          <option value="Adventure">Adventure</option>
        </select>
      </label>

      <label>
        Платформа
        <select
          value={platform}
          disabled={!platformsReady || pending}
          onChange={(event) => setPlatform(event.target.value)}
        >
          {platformResource.platforms.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </label>

      {platformResource.status === 'loading' && (
        <p className="reference-message">Загрузка списка платформ из Supabase...</p>
      )}
      {platformResource.status === 'error' && (
        <div className="reference-message reference-message--error">
          <span>Не удалось загрузить платформы: {platformResource.error}</span>
          <button type="button" className="text-button" onClick={platformResource.retry} disabled={pending}>
            Повторить запрос
          </button>
        </div>
      )}
      {platformResource.status === 'success' && platformResource.platforms.length === 0 && (
        <div className="reference-message">
          <span>Справочник платформ пуст.</span>
          <button type="button" className="text-button" onClick={platformResource.retry} disabled={pending}>
            Повторить запрос
          </button>
        </div>
      )}
      {platformResource.status === 'success' && platformResource.platforms.length > 0 && (
        <button type="button" className="text-button" onClick={platformResource.retry} disabled={pending}>
          Обновить справочник
        </button>
      )}

      <label>
        Цена, $
        <input
          type="number"
          step="0.01"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          disabled={pending}
        />
      </label>

      <label>
        Дата выхода
        <input
          type="date"
          value={releaseDate}
          onChange={(event) => setReleaseDate(event.target.value)}
          disabled={pending}
        />
      </label>

      <label>
        Рейтинг, 1-5
        <input
          type="number"
          min="1"
          max="5"
          step="0.1"
          value={rating}
          onChange={(event) => setRating(event.target.value)}
          disabled={pending}
        />
      </label>

      <label>
        Статус
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as GameStatus)}
          disabled={pending}
        >
          <option value="available">В наличии</option>
          <option value="preorder">Предзаказ</option>
          <option value="out_of_stock">Нет в наличии</option>
        </select>
      </label>

      <div className="form-actions">
        <button className="button" type="submit" disabled={!platformsReady || pending}>
          {pending ? 'Сохранение...' : buttonText}
        </button>
        <button className="button button--secondary" type="button" onClick={onCancel} disabled={pending}>
          Отмена
        </button>
      </div>
    </form>
  )
}
