import { and, eq, ne, sql } from 'drizzle-orm'
import { db } from '../db/client'
import { bookings, classes, payments, users } from '../db/schema'
import { HttpError } from '../lib/httpError'
import { emailService } from './emailService'
import { paymentProvider } from './paymentProvider'

export async function bookedCount(classId: number): Promise<number> {
  const [row] = await db
    .select({ booked: sql<number>`coalesce(sum(${bookings.quantity}), 0)::int` })
    .from(bookings)
    .where(and(eq(bookings.classId, classId), ne(bookings.status, 'cancelled')))
  return row.booked
}

export async function createBooking(userId: number, classId: number, quantity: number) {
  const [cls] = await db.select().from(classes).where(eq(classes.id, classId))
  if (!cls) throw new HttpError(404, 'Class not found')

  const booked = await bookedCount(classId)
  if (booked + quantity > cls.capacity) throw new HttpError(409, 'Class is full')

  const amount = cls.price * quantity
  const [booking] = await db.insert(bookings).values({ userId, classId, quantity, amount }).returning()

  const charge = await paymentProvider.createCharge({ amount, bookingId: booking.id })
  await db.insert(payments).values({ bookingId: booking.id, providerRef: charge.ref, amount })

  const [user] = await db.select().from(users).where(eq(users.id, userId))
  await emailService.send(user.email, 'Booking received', `We have reserved ${quantity} spot(s) for ${cls.title}.`)

  return booking
}

export async function confirmPayment(providerRef: string) {
  const [payment] = await db.select().from(payments).where(eq(payments.providerRef, providerRef))
  if (!payment) throw new HttpError(404, 'Unknown payment')

  await db.update(payments).set({ status: 'paid' }).where(eq(payments.id, payment.id))
  await db.update(bookings).set({ status: 'confirmed' }).where(eq(bookings.id, payment.bookingId))

  const [booking] = await db.select().from(bookings).where(eq(bookings.id, payment.bookingId))
  const [user] = await db.select().from(users).where(eq(users.id, booking.userId))
  await emailService.send(user.email, 'Booking confirmed', 'Your payment was received. See you in class!')
}

export async function listBookingsForUser(userId: number) {
  const rows = await db.select().from(bookings).where(eq(bookings.userId, userId))
  const result = []
  for (const b of rows) {
    const [cls] = await db.select().from(classes).where(eq(classes.id, b.classId))
    result.push({ ...b, className: cls.title })
  }
  return result
}
