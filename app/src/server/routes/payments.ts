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
