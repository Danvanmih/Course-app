const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

type ErrorBody = {
  error?: { code: string; message: string; fields?: Record<string, string> }
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: Record<string, string>

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

// Токен передаёт вызывающий код из текущей сессии useAuth, здесь он не сохраняется.
export async function apiFetch<T>(
  path: string,
  accessToken: string,
  options: { method?: 'GET' | 'POST'; body?: unknown } = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new ApiError(0, 'CONFIG', 'Не настроена переменная VITE_API_BASE_URL.')
  }

  const hasBody = options.body !== undefined
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(hasBody && { 'Content-Type': 'application/json' }),
      },
      ...(hasBody && { body: JSON.stringify(options.body) }),
    })
  } catch {
    throw new ApiError(0, 'NETWORK', 'Сервер приложения недоступен. Проверьте сеть и повторите попытку.')
  }

  const payload = (await response.json().catch(() => null)) as ({ data?: T } & ErrorBody) | null

  if (response.status === 401) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Сессия истекла. Войдите снова.')
  }

  if (!response.ok || payload?.data === undefined) {
    throw new ApiError(
      response.status,
      payload?.error?.code ?? 'UNEXPECTED',
      payload?.error?.message ?? `Сервер вернул неожиданный ответ (${response.status}).`,
      payload?.error?.fields,
    )
  }

  return payload.data
}
