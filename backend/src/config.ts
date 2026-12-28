import { existsSync } from 'node:fs'

// Локальные значения берутся из backend/.env, на хостинге - из его настроек.
if (existsSync('.env')) {
  process.loadEnvFile('.env')
}

function required(name: string): string {
  const value = process.env[name]?.trim()

  if (!value) {
    throw new Error(`Не задана переменная окружения ${name}`)
  }

  return value
}

function readPort(value: string | undefined): number {
  const port = Number(value ?? 3000)

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT должен быть положительным целым числом')
  }

  return port
}

export type AppConfig = {
  supabaseUrl: string
  supabaseKey: string
  frontendOrigin: string
}

export function readConfig(): AppConfig & { port: number } {
  return {
    supabaseUrl: required('SUPABASE_URL'),
    supabaseKey: required('SUPABASE_PUBLISHABLE_KEY'),
    frontendOrigin: required('FRONTEND_ORIGIN'),
    port: readPort(process.env.PORT),
  }
}
