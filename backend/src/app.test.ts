import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { createApp } from './app.js'

// Упрощённая замена Supabase: узнаёт пользователя по токену и отдаёт только его строки.
const users: Record<string, { id: string; rows: number }> = {
  'token-a': { id: 'user-a', rows: 1200 },
  'token-b': { id: 'user-b', rows: 3 },
}
const inserted: Record<string, unknown>[] = []

const supabase = createServer(async (req, res) => {
  const user = users[(req.headers.authorization ?? '').replace('Bearer ', '')]
  const url = new URL(req.url ?? '/', 'http://localhost')
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body))
  }

  if (url.pathname === '/auth/v1/user') {
    return user
      ? send(200, { id: user.id, aud: 'authenticated' })
      : send(403, { code: 'bad_jwt', msg: 'invalid JWT' })
  }

  if (!user) {
    return send(200, [])
  }

  if (req.method === 'POST') {
    let raw = ''
    for await (const chunk of req) raw += chunk
    const row = JSON.parse(raw) as Record<string, unknown>

    if (row.platform_id === 'missing') {
      return send(409, { code: '23503', message: 'violates foreign key constraint' })
    }

    inserted.push(row)
    return send(201, { id: 'new-id', ...row })
  }

  const start = Number(url.searchParams.get('offset') ?? 0)
  const limit = Number(url.searchParams.get('limit'))
  const count = Math.max(0, Math.min(limit, user.rows - start))
  send(200, Array(count).fill({ status: 'available', release_date: '2024-01-01' }))
})

let api: Server
let base = ''

function address(server: Server) {
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}

before(async () => {
  supabase.listen(0)
  await once(supabase, 'listening')

  api = createApp({
    supabaseUrl: address(supabase),
    supabaseKey: 'sb_publishable_test',
    allowedOrigins: ['https://shop.example'],
  }).listen(0)
  await once(api, 'listening')
  base = address(api)
})

after(() => {
  api.close()
  supabase.close()
  supabase.closeAllConnections()
})

const game = {
  platformId: 'pc',
  title: 'Doom',
  description: 'Шутер',
  genre: 'Action',
  price: 20,
  releaseDate: '2024-01-01',
  rating: 4.5,
  status: 'available',
}

function request(path: string, token?: string, body?: unknown) {
  return fetch(base + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      'Content-Type': 'application/json',
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })
}

const summaryPath = '/api/summary?from=2020-01-01&to=2026-12-31'

test('health открыт, предметные маршруты без верного токена дают 401', async () => {
  assert.deepEqual(await (await request('/api/health')).json(), { status: 'ok' })

  for (const token of [undefined, 'random-string']) {
    for (const response of [
      await request(summaryPath, token),
      await request('/api/games', token, game),
    ]) {
      assert.equal(response.status, 401)
      assert.deepEqual(await response.json(), {
        error: { code: 'UNAUTHORIZED', message: 'Требуется действительный вход' },
      })
    }
  }
})

test('создание: 201 и владелец из токена', async () => {
  const response = await request('/api/games', 'token-b', game)
  assert.equal(response.status, 201)
  assert.equal(inserted.at(-1)?.owner_id, 'user-b')
})

test('чужой owner_id и неизвестная платформа дают 400', async () => {
  const before = inserted.length
  assert.equal((await request('/api/games', 'token-b', { ...game, owner_id: 'user-a' })).status, 400)

  const response = await request('/api/games', 'token-b', { ...game, platformId: 'missing' })
  assert.equal(response.status, 400)
  assert.doesNotMatch(await response.text(), /foreign key|23503/)
  assert.equal(inserted.length, before)
})

test('сводка читает все страницы, одновременные запросы не смешиваются', async () => {
  const totals = await Promise.all(
    ['token-a', 'token-b', 'token-a', 'token-b'].map(async (token) => {
      const body = (await (await request(summaryPath, token)).json()) as { data: { total: number } }
      return body.data.total
    }),
  )

  assert.deepEqual(totals, [1200, 3, 1200, 3])
})

test('неверный период - 400, старый маршрут ЛР 8 удалён - 404', async () => {
  assert.equal((await request('/api/summary?from=2026-01-01', 'token-a')).status, 400)
  assert.equal((await request('/api/summary/games', undefined, { items: [] })).status, 404)
})

test('CORS разрешает только заданный адрес', async () => {
  const allowedFor = async (origin: string) => {
    const response = await fetch(`${base}/api/games`, {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' },
    })
    return response.headers.get('access-control-allow-origin')
  }

  assert.equal(await allowedFor('https://shop.example'), 'https://shop.example')
  assert.equal(await allowedFor('https://shop.example.evil.test'), null)
})
