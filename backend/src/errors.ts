import type { NextFunction, Request, Response } from 'express'

export class HttpError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function badRequest(message: string): HttpError {
  return new HttpError(400, 'VALIDATION_ERROR', message)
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

  const { status, code, message } = known ?? new HttpError(500, 'INTERNAL_ERROR', 'Ошибка сервера')
  res.status(status).json({ error: { code, message } })
}
