import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Значения-заглушки из .env.example тоже считаем ненастроенными.
export const isSupabaseConfigured =
  Boolean(url && publishableKey) && !url.includes('your-project')

// Без настроек приложение не открывается (см. main.tsx), поэтому запасные значения не используются.
export const supabase = createClient(
  url || 'http://localhost',
  publishableKey || 'not-configured',
)
