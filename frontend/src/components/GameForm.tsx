import { useRef, useState, type FormEvent } from 'react'
import type { PlatformResource } from '../hooks/usePlatforms'
import { ApiError } from '../services/api'
import { gameStatusLabels, type GameDraft, type GameGenre, type GameStatus } from '../types/game'

type GameFormProps = {
  initial?: GameDraft
  buttonText: string
  onSave: (game: GameDraft) => Promise<void>
  onCancel: () => void
  platformResource: PlatformResource
}

const fieldLabels: Record<string, string> = {
  title: 'Название',
  description: 'Описание',
  genre: 'Жанр',
  platformId: 'Платформа',
  price: 'Цена',
  releaseDate: 'Дата выхода',
  rating: 'Рейтинг',
  status: 'Статус',
}

export function GameForm({
  initial,
  buttonText,
  onSave,
  onCancel,
  platformResource,
}: GameFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [genre, setGenre] = useState<GameGenre>(initial?.genre ?? 'Action')
  const [platform, setPlatform] = useState(initial?.platform ?? 'pc')
  const [price, setPrice] = useState(initial ? String(initial.price) : '')
  const [releaseDate, setReleaseDate] = useState(initial?.releaseDate ?? '')
  const [rating, setRating] = useState(initial ? String(initial.rating ?? '') : '')
  const [status, setStatus] = useState<GameStatus>(initial?.status ?? 'available')
  const [error, setError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const savingRef = useRef(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // Защита от второго клика до того, как кнопка успеет заблокироваться.
    if (savingRef.current) {
      return
    }

    if (title.trim().length < 2 || title.trim().length > 100) {
      setError('Название должно содержать от 2 до 100 символов.')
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

    const numericRating = rating.trim() === '' ? null : Number(rating)

    if (
      numericRating !== null &&
      (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5)
    ) {
      setError('Рейтинг должен быть от 1 до 5 или пустым.')
      return
    }

    setError('')

    try {
      savingRef.current = true
      setPending(true)
      setSubmitError('')
      setFieldErrors({})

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
      setFieldErrors(reason instanceof ApiError ? reason.fields : {})
      setSubmitError(
        reason instanceof Error ? reason.message : 'Не удалось сохранить запись.',
      )
    } finally {
      savingRef.current = false
      setPending(false)
    }
  }

  const platformsReady =
    platformResource.status === 'success' && platformResource.platforms.length > 0

  return (
    <form className="game-form" onSubmit={handleSubmit} noValidate>
      {error && <p className="form-error" role="alert">{error}</p>}
      {submitError && (
        <div className="form-error" role="alert">
          {submitError}
          {Object.keys(fieldErrors).length > 0 && (
            <ul>
              {Object.entries(fieldErrors).map(([name, message]) => (
                <li key={name}>{fieldLabels[name] ?? name}: {message}</li>
              ))}
            </ul>
          )}
        </div>
      )}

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
          {!platformResource.platforms.some((item) => item.id === platform) && (
            <option value={platform}>Выберите платформу</option>
          )}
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
        Рейтинг, 1-5 (необязательно)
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
          {Object.entries(gameStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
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
