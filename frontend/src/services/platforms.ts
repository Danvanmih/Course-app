import { supabase } from '../lib/supabase'

export type Platform = {
  id: string
  name: string
}

export function parsePlatforms(value: unknown): Platform[] {
  if (!Array.isArray(value)) {
    throw new Error('Неверный формат справочника платформ.')
  }

  const ids = new Set<string>()

  for (const item of value) {
    if (
      typeof item !== 'object' ||
      item === null ||
      !('id' in item) ||
      !('name' in item) ||
      typeof item.id !== 'string' ||
      typeof item.name !== 'string' ||
      item.id.trim() === '' ||
      item.name.trim() === ''
    ) {
      throw new Error('Неверный формат справочника платформ.')
    }

    if (ids.has(item.id)) {
      throw new Error('В справочнике повторяется id платформы.')
    }

    ids.add(item.id)
  }

  return value as Platform[]
}

export async function getPlatforms(signal: AbortSignal): Promise<Platform[]> {
  const { data, error } = await supabase
    .from('platforms')
    .select('id, name')
    .order('name')
    .abortSignal(signal)

  if (signal.aborted) {
    throw new DOMException('Запрос отменён', 'AbortError')
  }

  if (error) {
    throw new Error(`Не удалось загрузить платформы: ${error.message}`)
  }

  return parsePlatforms(data)
}
