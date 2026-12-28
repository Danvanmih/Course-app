import cors from 'cors'
import express from 'express'
import { errorHandler, HttpError, notFound } from './errors.js'
import { calculateGameSummary, parseSummaryBody } from './summary.js'

export function createApp(frontendOrigin: string) {
  const app = express()
  app.disable('x-powered-by')

  app.use(cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  }))
  app.use(express.json({ limit: '100kb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.post('/api/summary/:kind', (req, res) => {
    if (req.params.kind !== 'games') {
      throw new HttpError(404, 'NOT_FOUND', 'Неизвестный вид сводки')
    }

    const items = parseSummaryBody(req.body)
    const today = new Date().toISOString().slice(0, 10)
    res.json({ data: calculateGameSummary(items, today) })
  })

  app.use(notFound)
  app.use(errorHandler)

  return app
}
