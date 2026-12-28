// Проверка опубликованного приложения без входа в аккаунт.
// Запуск: node scripts/smoke.mjs https://адрес-frontend https://адрес-api
const [frontend, api] = process.argv.slice(2).map((url) => url.replace(/\/+$/, ''))

if (!frontend || !api) {
  console.error('Использование: node scripts/smoke.mjs <адрес frontend> <адрес api>')
  process.exit(1)
}

let failed = 0

async function check(name, run) {
  try {
    const passed = await run()
    console.log(`${passed ? 'OK    ' : 'ОШИБКА'} ${name}`)
    failed += passed ? 0 : 1
  } catch (error) {
    console.log(`ОШИБКА ${name}: ${error.message}`)
    failed += 1
  }
}

const corsOrigin = async (origin) =>
  (await fetch(`${api}/api/health`, { headers: { Origin: origin } }))
    .headers.get('access-control-allow-origin')

await check('API отвечает на /api/health', async () => {
  const response = await fetch(`${api}/api/health`)
  return response.status === 200 && (await response.text()) === '{"status":"ok"}'
})
await check('сводка без токена даёт 401', async () =>
  (await fetch(`${api}/api/summary?from=2024-01-01&to=2024-12-31`)).status === 401)
await check('создание без токена даёт 401', async () =>
  (await fetch(`${api}/api/games`, { method: 'POST' })).status === 401)
await check('неизвестный маршрут даёт 404', async () =>
  (await fetch(`${api}/api/unknown`)).status === 404)
await check('CORS разрешает адрес frontend', async () => (await corsOrigin(frontend)) === frontend)
await check('CORS не разрешает чужой адрес', async () =>
  (await corsOrigin('https://other.example')) !== 'https://other.example')
await check('внутренний адрес открывается напрямую', async () => {
  const response = await fetch(`${frontend}/games/new`)
  return response.status === 200 && (await response.text()).includes('id="root"')
})
await check('сборка обращается к этому API и не содержит секретных ключей', async () => {
  const html = await (await fetch(frontend)).text()
  const scripts = [...html.matchAll(/src="([^"]+\.js)"/g)].map((match) => match[1])
  const code = (await Promise.all(
    scripts.map(async (src) => (await fetch(new URL(src, frontend))).text()),
  )).join('')
  return code.includes(api) && !/sb_secret_[A-Za-z0-9]/.test(code)
})

console.log(failed === 0 ? 'Все проверки пройдены.' : `Не пройдено проверок: ${failed}.`)
process.exitCode = failed === 0 ? 0 : 1
