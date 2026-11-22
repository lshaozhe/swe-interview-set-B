import cors from 'cors'
import express from 'express'
import { config } from './config'
import { errorHandler } from './middleware/error'
import { adminRouter } from './routes/admin'
import { authRouter } from './routes/auth'
import { bookingsRouter } from './routes/bookings'
import { classesRouter } from './routes/classes'
import { paymentsRouter } from './routes/payments'

export function createApp() {
  const app = express()
  app.use(cors({ origin: config.corsOrigin, credentials: true }))
  app.use(express.json())

  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.use('/api/auth', authRouter)
  app.use('/api/classes', classesRouter)
  app.use('/api/bookings', bookingsRouter)
  app.use('/api/payments', paymentsRouter)
  app.use('/api/admin', adminRouter)

  app.use(errorHandler)
  return app
}
