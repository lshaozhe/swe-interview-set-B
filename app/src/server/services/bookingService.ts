// INTERVIEWER-ANNOTATION-START
// [BE-11 · T2 · reliability] Webhook handling is not idempotent: a retried event re-sends emails and re-runs state changes; the provider retries by design.
//     Look near: await db.update(payments).set({ status: 'paid' })
// [DA-04 · T2 · performance] N+1: one class lookup per booking; the class list also runs one count query per class.
//     Look near: const [cls] = await db.select().from(classes).where(eq(classes.id, b.classId))
// [DA-08 · T3 · data-integrity] Capacity is enforced by check-then-insert in application code with no transaction or lock: concurrent requests oversell.
//     Look near: const booked = await bookedCount(classId)
// [DA-09 · T3 · data-integrity] Pending bookings hold a spot forever: nothing expires an unpaid hold; availability is an aggregate recomputed on every read.
//     Look near: ne(bookings.status, 'cancelled')
// [SA-02 · T2 · reliability] Email and payment-provider calls happen inside the request: a mail outage returns a 500 even though the booking row was committed, and latency adds up.
//     Look near: await emailService.send(user.email, 'Booking received'
// [SA-04 · T2 · quality] Services import a global db singleton and call providers directly: tests must mock modules or share one global database.
//     Look near: import { db } from '../db/client'
// [SA-07 · T3 · reliability] Booking row, provider charge and payment row are three separate non-atomic steps across a network boundary: crashes leave orphan charges or holds.
//     Look near: const charge = await paymentProvider.createCharge(
// INTERVIEWER-ANNOTATION-END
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
