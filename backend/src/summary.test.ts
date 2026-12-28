import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calculateGameSummary, parseSummaryBody, type SummaryGame } from './summary.js'

const today = '2026-12-28'

test('пустой набор даёт нули', () => {
  assert.deepEqual(calculateGameSummary([], today), {
    total: 0,
    availableShare: 0,
    overduePreorders: 0,
  })
})

test('сегодняшний предзаказ не просрочен, вышедшие игры не учитываются', () => {
  const items: SummaryGame[] = [
    { status: 'preorder', releaseDate: '2026-12-27' },
    { status: 'preorder', releaseDate: '2026-12-28' },
    { status: 'preorder', releaseDate: '2026-12-29' },
    { status: 'available', releaseDate: '2020-01-01' },
  ]

  assert.equal(calculateGameSummary(items, today).overduePreorders, 1)
})

test('доля округляется до одного знака', () => {
  const items: SummaryGame[] = [
    { status: 'available', releaseDate: '2020-01-01' },
    { status: 'out_of_stock', releaseDate: '2020-01-01' },
    { status: 'out_of_stock', releaseDate: '2020-01-01' },
  ]

  assert.equal(calculateGameSummary(items, today).availableShare, 33.3)
})

test('разбор отклоняет неверные данные', () => {
  const valid = { status: 'available', releaseDate: '2024-02-29' }

  assert.deepEqual(parseSummaryBody({ items: [{ ...valid, extra: 1 }] }), [valid])

  for (const body of [
    undefined,
    [],
    { items: 'x' },
    { items: [null] },
    { items: [{ ...valid, status: 'done' }] },
    { items: [{ ...valid, releaseDate: '2025-02-29' }] },
    { items: Array(501).fill(valid) },
  ]) {
    assert.throws(() => parseSummaryBody(body), { status: 400, code: 'VALIDATION_ERROR' })
  }
})
