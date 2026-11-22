import { eq } from 'drizzle-orm'
import { Router } from 'express'
import { db } from '../db/client'
import { bookings, classes, payments } from '../db/schema'
import { requireAuth } from '../middleware/auth'
import { createBooking, listBookingsForUser } from '../services/bookingService'
import { paymentProvider } from '../services/paymentProvider'

export const bookingsRouter = Router()

bookingsRouter.post('/', requireAuth, async (req, res) => {
  const { classId, userId, quantity } = req.body
  if (!classId) return res.status(400).json({ error: 'classId is required' })

  const booking = await createBooking(userId ?? req.user!.id, classId, quantity ?? 1)
  res.status(201).json(booking)
})

bookingsRouter.get('/mine', requireAuth, async (req, res) => {
  res.json(await listBookingsForUser(req.user!.id))
})

bookingsRouter.get('/:id', requireAuth, async (req, res) => {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, Number(req.params.id)))
  if (!booking) return res.status(404).json({ error: 'Booking not found' })
  res.json(booking)
})

bookingsRouter.delete('/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, id))
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const [cls] = await db.select().from(classes).where(eq(classes.id, booking.classId))
  const hoursUntilStart = (cls.startsAt.getTime() - Date.now()) / 36e5
  const refundRatio = hoursUntilStart > 24 ? 1 : 0.5

  const [payment] = await db.select().from(payments).where(eq(payments.bookingId, id))
  let refunded = 0
  if (payment && payment.status === 'paid') {
    refunded = payment.amount * refundRatio
    await paymentProvider.refund({ ref: payment.providerRef, amount: refunded })
  }

  await db.update(bookings).set({ status: 'cancelled' }).where(eq(bookings.id, id))
  res.json({ ok: true, refunded })
})
