import { apiFetch } from './api'

export type GameSummary = {
  total: number
  availableShare: number
  overduePreorders: number
}

export type SummaryPeriod = { from: string; to: string }

export function getSummary(period: SummaryPeriod, accessToken: string): Promise<GameSummary> {
  return apiFetch<GameSummary>(`/api/summary?${new URLSearchParams(period)}`, accessToken)
}
