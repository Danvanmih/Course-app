import { useState, type FormEvent } from 'react'
import type { PlatformResource } from '../hooks/usePlatforms'
import { emptyGameFilters, maxSearchLength, type GameFilters } from '../services/games'
import { gameStatusLabels, type GameStatus } from '../types/game'

type GameFiltersFormProps = {
  initial: GameFilters
  pending: boolean
  platformResource: PlatformResource
  onApply: (filters: GameFilters) => void
}

export function GameFiltersForm({
  initial,
  pending,
  platformResource,
  onApply,
}: GameFiltersFormProps) {
  // Черновик меняется при вводе, запрос уходит только после «Применить».
  const [draft, setDraft] = useState(initial)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(draft)
  }

  function handleReset() {
    setDraft(emptyGameFilters)
    onApply(emptyGameFilters)
  }

  return (
    <form className="filter-panel" onSubmit={handleSubmit} aria-label="Поиск и фильтры">
      <label>
        Название
        <input
          type="search"
          placeholder="Например, Witcher"
          maxLength={maxSearchLength}
          value={draft.search}
          onChange={(event) => setDraft({ ...draft, search: event.target.value })}
        />
      </label>

      <label>
        Статус
        <select
          value={draft.status}
          onChange={(event) =>
            setDraft({ ...draft, status: event.target.value as GameStatus | 'all' })
          }
        >
          <option value="all">Все статусы</option>
          {Object.entries(gameStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <label>
        Платформа
        <select
          value={draft.platformId}
          onChange={(event) => setDraft({ ...draft, platformId: event.target.value })}
        >
          <option value="all">Все платформы</option>
          {platformResource.platforms.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </label>

      <div className="filter-panel__actions">
        <button className="button" type="submit" disabled={pending}>
          {pending ? 'Загрузка...' : 'Применить'}
        </button>
        <button className="button button--secondary" type="button" onClick={handleReset}>
          Сбросить
        </button>
      </div>
    </form>
  )
}
