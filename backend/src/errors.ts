import type { NextFunction, Request, Response } from 'express'

export type FieldErrors = Record<string, string>

export class HttpError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: FieldErrors | undefined

  constructor(status: number, code: string, message: string, fields?: FieldErrors) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export function badRequest(message: string, fields?: FieldErrors): HttpError {
  return new HttpError(400, 'VALIDATION_ERROR', message, fields)
}

export function unauthorized(): HttpError {
  return new HttpError(401, 'UNAUTHORIZED', 'Требуется действительный вход')
}

type DatabaseError = { code?: string; message: string }

// Ожидаемые нарушения превращаются в понятный ответ, остальное остаётся 500 без деталей SQL.
export function mapSupabaseError(error: DatabaseError): Error {
  switch (error.code) {
    case '23503':
      return badRequest('Выбранной платформы нет в справочнике', {
        platformId: 'Обновите справочник и выберите другую платформу',
      })
    case '23502':
    case '23514':
    case '22003':
      return badRequest('Значения полей нарушают ограничения базы данных')
    case '23505':
      return new HttpError(409, 'CONFLICT', 'Такая запись уже существует')
    // Токен истёк между проверкой пользователя и запросом к базе.
    case 'PGRST301':
    case 'PGRST303':
      return unauthorized()
    default:
      return new Error(`Supabase ${error.code ?? 'без кода'}: ${error.message}`)
  }
}

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'NOT_FOUND', 'Маршрут не найден'))
}

// express.json сообщает о своих ошибках через поле type.
function fromBodyParser(error: unknown): HttpError | null {
  const type = error instanceof Error && 'type' in error ? error.type : null

  if (type === 'entity.parse.failed') {
    return badRequest('Тело запроса не является корректным JSON')
  }

  if (type === 'entity.too.large') {
    return new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Тело запроса больше 100 КБ')
  }

  return null
}

// Express узнаёт обработчик ошибок по четырём аргументам, поэтому _next нужен.
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  const known = error instanceof HttpError ? error : fromBodyParser(error)

  if (!known) {
    console.error('Необработанная ошибка:', error)
  }

  const { status, code, message, fields } =
    known ?? new HttpError(500, 'INTERNAL_ERROR', 'Ошибка сервера')
  res.status(status).json({ error: { code, message, ...(fields && { fields }) } })
}
