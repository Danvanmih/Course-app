import type { GameDraft } from '../types/game'

// Черновик переживает повторный вход, но доступен только тому же пользователю в этой вкладке.
const storageKey = (userId: string) => `game-draft:${userId}`

export function saveDraft(userId: string, draft: GameDraft): void {
  try {
    sessionStorage.setItem(storageKey(userId), JSON.stringify(draft))
  } catch {
    // Хранилище может быть недоступно: тогда черновик просто не переживёт вход.
  }
}

export function loadDraft(userId: string): GameDraft | undefined {
  try {
    const value = sessionStorage.getItem(storageKey(userId))
    return value ? (JSON.parse(value) as GameDraft) : undefined
  } catch {
    return undefined
  }
}

export function clearDraft(userId: string): void {
  try {
    sessionStorage.removeItem(storageKey(userId))
  } catch {
    // Удалять нечего.
  }
}
