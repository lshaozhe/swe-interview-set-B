// INTERVIEWER-ANNOTATION-START
// [BE-10 · T2 · security] Webhook is unauthenticated: no signature check (the secret in config is never used), and JSON is parsed before the raw body is available.
//     Look near: paymentsRouter.post('/webhook'
// INTERVIEWER-ANNOTATION-END
import { Router } from 'express'
import { confirmPayment } from '../services/bookingService'

export const paymentsRouter = Router()

// Called by the payment provider when a charge settles.
paymentsRouter.post('/webhook', async (req, res) => {
  const event = req.body
  if (event.type === 'charge.succeeded') {
    await confirmPayment(event.data.ref)
  }
  res.json({ received: true })
})
