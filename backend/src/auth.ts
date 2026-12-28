import type { SupabaseClient } from '@supabase/supabase-js'
import type { NextFunction, Request, Response } from 'express'
import { unauthorized } from './errors.js'

export type AuthLocals = { auth: { token: string; userId: string } }

export function requireUser(verifier: SupabaseClient) {
  return async (
    req: Request,
    res: Response<unknown, AuthLocals>,
    next: NextFunction,
  ): Promise<void> => {
    const token = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1]

    if (!token) {
      throw unauthorized()
    }

    // Подпись, срок и существование пользователя проверяет Supabase Auth.
    const { data, error } = await verifier.auth.getUser(token)

    if (error) {
      // Недоступность Auth - сбой сервиса, а не плохой токен пользователя.
      if (error.name === 'AuthRetryableFetchError' || (error.status ?? 0) >= 500) {
        throw error
      }

      console.warn('Токен отклонён:', error.code ?? error.name)
      throw unauthorized()
    }

    res.locals.auth = { token, userId: data.user.id }
    next()
  }
}
