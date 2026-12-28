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

// Браузер сравнивает origin целиком: лишний путь или слеш в конце сломает CORS.
function readOrigin(name: string, value: string): string {
  if (!URL.canParse(value) || new URL(value).origin !== value) {
    throw new Error(`${name}: нужен адрес вида https://site.example без пути и слеша в конце`)
  }

  return value
}

export type AppConfig = {
  supabaseUrl: string
  supabaseKey: string
  allowedOrigins: string[]
}

export function readConfig(): AppConfig & { host: string; port: number } {
  return {
    supabaseUrl: required('SUPABASE_URL'),
    supabaseKey: required('SUPABASE_PUBLISHABLE_KEY'),
    allowedOrigins: [
      readOrigin('FRONTEND_ORIGIN', required('FRONTEND_ORIGIN')),
      // Необязательный адрес для разработки, на хостинге его обычно не задают.
      ...(process.env.DEV_ORIGIN ? [readOrigin('DEV_ORIGIN', process.env.DEV_ORIGIN)] : []),
    ],
    host: process.env.HOST ?? '0.0.0.0',
    port: readPort(process.env.PORT),
  }
}
