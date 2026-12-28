import { existsSync } from 'node:fs'

// Локальные значения берутся из backend/.env, на хостинге - из его настроек.
if (existsSync('.env')) {
  process.loadEnvFile('.env')
}

function readPort(value: string | undefined): number {
  const port = Number(value ?? 3000)

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT должен быть положительным целым числом')
  }

  return port
}

export const config = {
  port: readPort(process.env.PORT),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
}
