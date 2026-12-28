import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { AppConfig } from './config.js'

const statelessAuth = {
  autoRefreshToken: false,
  persistSession: false,
  detectSessionInUrl: false,
}

// Общий клиент нужен только для проверки токенов, личные данные через него не читаются.
export function createVerifierClient(config: AppConfig): SupabaseClient {
  return createClient(config.supabaseUrl, config.supabaseKey, { auth: statelessAuth })
}

// Новый клиент на каждый запрос: токены разных пользователей не могут смешаться,
// а база применяет RLS от имени владельца токена.
export function createUserClient(config: AppConfig, token: string): SupabaseClient {
  return createClient(config.supabaseUrl, config.supabaseKey, {
    auth: statelessAuth,
    accessToken: async () => token,
  })
}
