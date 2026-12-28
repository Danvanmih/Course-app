import { useState } from 'react'
import { emptyGameFilters, getGames } from '../services/games'
import { getGameSummary, type GameSummary } from '../services/summary'

type SummaryState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; summary: GameSummary }

export function SummaryPage() {
  const [state, setState] = useState<SummaryState>({ status: 'idle' })

  async function handleCalculate() {
    try {
      setState({ status: 'loading' })
      // Перед каждым расчётом берём свежий список, а не сохранённую копию.
      const games = await getGames(emptyGameFilters)
      setState({ status: 'success', summary: await getGameSummary(games) })
    } catch (reason) {
      setState({
        status: 'error',
        error: reason instanceof Error ? reason.message : 'Не удалось рассчитать сводку.',
      })
    }
  }

  const pending = state.status === 'loading'

  return (
    <section>
      <p className="eyebrow">Мои игры</p>
      <h1>Сводка</h1>
      <p className="page-description">Показатели по всем вашим играм считает отдельный сервер.</p>

      <div className="form-actions summary-actions">
        <button className="button" type="button" onClick={handleCalculate} disabled={pending}>
          {pending ? 'Считаем...' : 'Рассчитать'}
        </button>
      </div>

      {state.status === 'idle' && <p>Сводка ещё не рассчитана.</p>}
      {pending && <p role="status">Идёт расчёт...</p>}
      {state.status === 'error' && <p className="form-error" role="alert">{state.error}</p>}

      {state.status === 'success' && (
        <dl className="details-grid">
          <div><dt>Всего игр</dt><dd>{state.summary.total}</dd></div>
          <div><dt>Доля в наличии</dt><dd>{state.summary.availableShare}%</dd></div>
          <div>
            <dt>Предзаказы с прошедшей датой выхода</dt>
            <dd>{state.summary.overduePreorders}</dd>
          </div>
        </dl>
      )}
    </section>
  )
}
