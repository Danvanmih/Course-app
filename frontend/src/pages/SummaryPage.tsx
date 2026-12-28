import { useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { ApiError } from '../services/api'
import { getSummary, type GameSummary, type SummaryPeriod } from '../services/summary'

type SummaryState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string; sessionExpired: boolean }
  | { status: 'success'; summary: GameSummary; period: SummaryPeriod }

export function SummaryPage({ session }: { session: Session }) {
  const [period, setPeriod] = useState<SummaryPeriod>(() => ({
    from: '2000-01-01',
    to: `${new Date().getFullYear() + 1}-12-31`,
  }))
  const [state, setState] = useState<SummaryState>({ status: 'idle' })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      setState({ status: 'loading' })
      const summary = await getSummary(period, session.access_token)
      setState({ status: 'success', summary, period })
    } catch (reason) {
      setState({
        status: 'error',
        error: reason instanceof Error ? reason.message : 'Не удалось получить сводку.',
        sessionExpired: reason instanceof ApiError && reason.status === 401,
      })
    }
  }

  const pending = state.status === 'loading'

  return (
    <section>
      <p className="eyebrow">Мои игры</p>
      <h1>Сводка</h1>
      <p className="page-description">
        Сервер читает ваши игры из базы и считает показатели по дате выхода. Обе даты входят в период.
      </p>

      <form className="filter-panel summary-actions" onSubmit={handleSubmit}>
        <label>
          Вышли с
          <input
            type="date"
            required
            value={period.from}
            onChange={(event) => setPeriod({ ...period, from: event.target.value })}
          />
        </label>
        <label>
          по
          <input
            type="date"
            required
            value={period.to}
            onChange={(event) => setPeriod({ ...period, to: event.target.value })}
          />
        </label>
        <button className="button" type="submit" disabled={pending}>
          {pending ? 'Считаем...' : 'Рассчитать'}
        </button>
      </form>

      {state.status === 'idle' && <p>Сводка ещё не рассчитана.</p>}
      {pending && <p role="status">Идёт расчёт. Первый запрос после простоя сервера может занять больше времени.</p>}

      {state.status === 'error' && (
        <div className="form-error" role="alert">
          {state.error}{' '}
          {state.sessionExpired && (
            <button
              className="text-button"
              type="button"
              onClick={() => void supabase.auth.signOut({ scope: 'local' })}
            >
              Войти снова
            </button>
          )}
        </div>
      )}

      {state.status === 'success' && (
        <>
          <p>Период: {state.period.from} — {state.period.to}</p>
          <dl className="details-grid">
            <div><dt>Всего игр</dt><dd>{state.summary.total}</dd></div>
            <div><dt>Доля в наличии</dt><dd>{state.summary.availableShare}%</dd></div>
            <div>
              <dt>Предзаказы с прошедшей датой выхода</dt>
              <dd>{state.summary.overduePreorders}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  )
}
