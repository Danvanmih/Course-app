import cors from 'cors'
import express, { type Request, type Response } from 'express'
import { requireUser, type AuthLocals } from './auth.js'
import type { AppConfig } from './config.js'
import { parseDateRange } from './dates.js'
import { errorHandler, notFound } from './errors.js'
import { insertGame, parseCreateGame } from './games.js'
import { calculateGameSummary, loadAllGamesForSummary } from './summary.js'
import { createUserClient, createVerifierClient } from './supabase.js'

type AuthResponse = Response<unknown, AuthLocals>

export function createApp(config: AppConfig) {
  const app = express()
  const withUser = requireUser(createVerifierClient(config))

  app.disable('x-powered-by')
  app.use(cors({
    origin: config.allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  }))
  app.use(express.json({ limit: '100kb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.post('/api/games', withUser, async (req: Request, res: AuthResponse) => {
    const { token, userId } = res.locals.auth
    const input = parseCreateGame(req.body)
    const data = await insertGame(createUserClient(config, token), userId, input)
    res.status(201).json({ data })
  })

  app.get('/api/summary', withUser, async (req: Request, res: AuthResponse) => {
    const range = parseDateRange(req.query)
    const games = await loadAllGamesForSummary(createUserClient(config, res.locals.auth.token), range)
    res.json({ data: calculateGameSummary(games, range.today) })
  })

  app.use(notFound)
  app.use(errorHandler)

  return app
}
