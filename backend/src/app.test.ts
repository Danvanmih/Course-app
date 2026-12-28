import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { createApp } from './app.js'

const origin = 'http://localhost:5173'
const server = createApp(origin).listen(0)
let base = ''

before(async () => {
  if (!server.listening) {
    await once(server, 'listening')
  }

  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

after(() => server.close())

function post(path: string, body: string) {
  return fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body,
  })
}

async function errorCode(response: Response) {
  const body = (await response.json()) as { error: { code: string } }
  return body.error.code
}

test('health отвечает только статусом', async () => {
  const response = await fetch(`${base}/api/health`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok' })
})

test('верное тело даёт 200 и показатели', async () => {
  const items = [
    { status: 'available', releaseDate: '2020-01-01' },
    { status: 'preorder', releaseDate: '2020-01-01' },
  ]
  const response = await post('/api/summary/games', JSON.stringify({ items }))

  assert.equal(response.status, 200)
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
  assert.deepEqual(await response.json(), {
    data: { total: 2, availableShare: 50, overduePreorders: 1 },
  })
})

test('неверные поля и битый JSON дают 400 в одном формате', async () => {
  for (const body of ['{"items":[{"status":"done"}]}', '{oops']) {
    const response = await post('/api/summary/games', body)
    assert.equal(response.status, 400)
    assert.equal(await errorCode(response), 'VALIDATION_ERROR')
  }
})

test('неизвестные kind и маршрут дают 404, большое тело - 413', async () => {
  for (const path of ['/api/summary/books', '/api/unknown']) {
    const response = await post(path, '{"items":[]}')
    assert.equal(response.status, 404)
    assert.equal(await errorCode(response), 'NOT_FOUND')
  }

  assert.equal((await post('/api/summary/games', `"${'x'.repeat(110_000)}"`)).status, 413)
})
