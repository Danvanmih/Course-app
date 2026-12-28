import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseDateRange } from './dates.js'
import { HttpError, mapSupabaseError } from './errors.js'
import { parseCreateGame } from './games.js'
import { calculateGameSummary, type SummaryGame } from './summary.js'

const today = '2026-12-28'

const validGame = {
  platformId: 'pc',
  title: '  Doom  ',
  description: 'Шутер',
  genre: 'Action',
  price: 19.99,
  releaseDate: '2024-02-29',
  rating: null,
  status: 'available',
}

test('сводка: пустой набор, граница дня и округление', () => {
  assert.deepEqual(calculateGameSummary([], today), {
    total: 0,
    availableShare: 0,
    overduePreorders: 0,
  })

  const items: SummaryGame[] = [
    { status: 'preorder', releaseDate: '2026-12-27' },
    { status: 'preorder', releaseDate: '2026-12-28' },
    { status: 'available', releaseDate: '2020-01-01' },
  ]

  assert.deepEqual(calculateGameSummary(items, today), {
    total: 3,
    availableShare: 33.3,
    overduePreorders: 1,
  })
})

test('верная игра: строки обрезаются, лишние поля отбрасываются', () => {
  assert.deepEqual(parseCreateGame({ ...validGame, extra: 1 }), { ...validGame, title: 'Doom' })
})

test('поля, которые назначает сервер, отклоняются', () => {
  for (const name of ['owner_id', 'id', 'created_at']) {
    assert.throws(() => parseCreateGame({ ...validGame, [name]: 'x' }), { status: 400 })
  }
})

test('неверные поля перечисляются в fields', () => {
  const wrong = { title: 'x', price: 1.999, releaseDate: '2025-02-29', rating: 6, status: 'done' }

  assert.throws(
    () => parseCreateGame({ ...validGame, ...wrong }),
    (error) => {
      assert.ok(error instanceof HttpError)
      assert.deepEqual(Object.keys(error.fields ?? {}).sort(), Object.keys(wrong).sort())
      return true
    },
  )
})

test('период: обе даты обязательны, порядок и длина проверяются', () => {
  const now = new Date(`${today}T10:00:00Z`)

  assert.deepEqual(parseDateRange({ from: today, to: today }, now), { from: today, to: today, today })

  for (const query of [
    {},
    { from: today },
    { from: '2026-13-01', to: today },
    { from: '2027-01-01', to: today },
    { from: '1900-01-01', to: today },
  ]) {
    assert.throws(() => parseDateRange(query, now), { status: 400 })
  }
})

test('ошибки базы: ограничения дают 400 и 409, неизвестная ошибка остаётся внутренней', () => {
  const status = (code: string) => {
    const error = mapSupabaseError({ code, message: 'SQL detail' })
    return error instanceof HttpError ? error.status : 500
  }

  assert.deepEqual(['23503', '23514', '23505', '42501'].map(status), [400, 400, 409, 500])
})
