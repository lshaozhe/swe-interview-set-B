import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { pg } from '../../app/src/server/db/client'
import { createBooking } from '../../app/src/server/services/bookingService'
import { emailService } from '../../app/src/server/services/emailService'
import { paymentProvider } from '../../app/src/server/services/paymentProvider'
import { app, freshDb, login, registerUser } from '../../app/tests/server/helpers'

let ids: Awaited<ReturnType<typeof freshDb>>

beforeEach(async () => {
  vi.restoreAllMocks()
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  ids = await freshDb()
})

const auth = (token: string) => ({ Authorization: `Bearer ${token}` })

describe('proofs: SlotBook', () => {
  it('BE-01 register accepts a role from the request body (privilege escalation)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'sneaky@x.test', name: 'S', password: 'password123', role: 'admin' })
    expect(res.body.user.role).toBe('admin')

    const created = await request(app)
      .post('/api/admin/classes')
      .set(auth(res.body.token))
      .send({ title: 'Mine', description: '<img src=x onerror=alert(1)>', startsAt: '2027-01-01T10:00:00Z', capacity: 5, price: 1, instructor: 'me' })
    expect(created.status).toBe(201)
  })

  it('BE-02 any logged-in user can read another user\'s booking (IDOR)', async () => {
    const member = await login()
    const booking = await request(app).post('/api/bookings').set(auth(member)).send({ classId: ids.classIds[0], quantity: 1 })
    const stranger = await registerUser('stranger@x.test')

    const res = await request(app).get(`/api/bookings/${booking.body.id}`).set(auth(stranger))
    expect(res.status).toBe(200)
    expect(res.body.userId).toBe(ids.memberId)
  })

  it('BE-03 booking userId is taken from the request body', async () => {
    const stranger = await registerUser('stranger@x.test')
    const res = await request(app).post('/api/bookings').set(auth(stranger)).send({ classId: ids.classIds[0], quantity: 1, userId: ids.memberId })
    expect(res.body.userId).toBe(ids.memberId)
  })

  it('BE-10 unsigned webhook confirms a booking without any payment', async () => {
    const member = await login()
    await request(app).post('/api/bookings').set(auth(member)).send({ classId: ids.classIds[0], quantity: 1 })
    const { rows } = await pg.query<{ provider_ref: string }>('SELECT provider_ref FROM payments')

    const res = await request(app).post('/api/payments/webhook').send({ type: 'charge.succeeded', data: { ref: rows[0].provider_ref } })
    expect(res.status).toBe(200)
    const mine = await request(app).get('/api/bookings/mine').set(auth(member))
    expect(mine.body[0].status).toBe('confirmed')
  })

  it('BE-11 replaying a webhook sends the confirmation email again (no idempotency)', async () => {
    const send = vi.spyOn(emailService, 'send').mockResolvedValue(undefined)
    const member = await login()
    await request(app).post('/api/bookings').set(auth(member)).send({ classId: ids.classIds[0], quantity: 1 })
    const { rows } = await pg.query<{ provider_ref: string }>('SELECT provider_ref FROM payments')
    const event = { type: 'charge.succeeded', data: { ref: rows[0].provider_ref } }

    await request(app).post('/api/payments/webhook').send(event)
    await request(app).post('/api/payments/webhook').send(event)

    const confirmations = send.mock.calls.filter(c => c[1] === 'Booking confirmed')
    expect(confirmations).toHaveLength(2)
  })

  it('BE-12 cancelling twice refunds twice', async () => {
    const refund = vi.spyOn(paymentProvider, 'refund')
    const member = await login()
    const booking = await request(app).post('/api/bookings').set(auth(member)).send({ classId: ids.classIds[0], quantity: 1 })
    await pg.query(`UPDATE payments SET status = 'paid'`)

    await request(app).delete(`/api/bookings/${booking.body.id}`).set(auth(member))
    await request(app).delete(`/api/bookings/${booking.body.id}`).set(auth(member))

    expect(refund).toHaveBeenCalledTimes(2)
  })

  it('DA-08 two people can both book the last spot (oversell race)', async () => {
    const potteryId = ids.classIds[2] // capacity 1
    const other = await registerUser('b@x.test')
    const { rows: u } = await pg.query<{ id: number }>(`SELECT id FROM users WHERE email = 'b@x.test'`)
    expect(other).toBeTruthy()

    const results = await Promise.allSettled([
      createBooking(ids.memberId, potteryId, 1),
      createBooking(u[0].id, potteryId, 1)
    ])

    expect(results.map(r => r.status)).toEqual(['fulfilled', 'fulfilled'])
    const { rows } = await pg.query<{ n: number }>(`SELECT count(*)::int AS n FROM bookings WHERE class_id = ${potteryId}`)
    expect(rows[0].n).toBe(2) // capacity is 1
  })

  it('BE-13 the same user can book the same class many times (no uniqueness, no idempotency key)', async () => {
    const member = await login()
    const body = { classId: ids.classIds[0], quantity: 1 }
    const first = await request(app).post('/api/bookings').set(auth(member)).send(body)
    const second = await request(app).post('/api/bookings').set(auth(member)).send(body)
    expect([first.status, second.status]).toEqual([201, 201])
    expect(first.body.id).not.toBe(second.body.id)
  })

  it('BE-05 bad input returns 500 and leaks a stack trace (no validation, no error mapping)', async () => {
    const member = await login()
    const res = await request(app).post('/api/bookings').set(auth(member)).send({ classId: 99999, quantity: 1 })
    expect(res.status).toBe(404)

    const bad = await request(app).post('/api/auth/login').send({ email: 'member@slotbook.test' }) // no password
    expect(bad.status).toBe(500)
    expect(bad.body.stack).toContain('Error')
  })

  it('BE-06 login reveals whether an email has an account (user enumeration)', async () => {
    const unknown = await request(app).post('/api/auth/login').send({ email: 'nobody@x.test', password: 'x' })
    const known = await request(app).post('/api/auth/login').send({ email: 'member@slotbook.test', password: 'wrong' })
    expect(unknown.status).toBe(404)
    expect(known.status).toBe(401)
  })

  it('DA-04 my-bookings runs one query per booking (N+1)', async () => {
    const member = await login()
    for (const classId of [ids.classIds[0], ids.classIds[0], ids.classIds[0], ids.classIds[3], ids.classIds[3]]) {
      await request(app).post('/api/bookings').set(auth(member)).send({ classId, quantity: 1 })
    }
    const spy = vi.spyOn(pg, 'query')
    await request(app).get('/api/bookings/mine').set(auth(member))
    expect(spy.mock.calls.length).toBe(6) // 1 for bookings + 1 per booking
  })

  it('DA-02 money is stored as a binary float', async () => {
    const member = await login()
    const res = await request(app).post('/api/bookings').set(auth(member)).send({ classId: ids.classIds[2], quantity: 3 }) // 33.33 x 3
    const exact = 99.99
    const { rows } = await pg.query<{ amount: number }>('SELECT amount FROM bookings')
    expect(res.body.amount === exact && rows[0].amount === exact).toBe(false)
  })

  it('DA-01 no secondary indexes exist beyond primary keys and unique(email)', async () => {
    const { rows } = await pg.query<{ indexname: string }>(`SELECT indexname FROM pg_indexes WHERE schemaname = 'public'`)
    expect(rows.map(r => r.indexname).sort()).toEqual(['bookings_pkey', 'classes_pkey', 'payments_pkey', 'users_email_key', 'users_pkey'])
  })

  it('BE-09 the class list has no upper bound on page size', async () => {
    const res = await request(app).get('/api/classes?limit=100000')
    expect(res.status).toBe(200)
  })

  it('DSO-01 the login route logs the plaintext password', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    await request(app).post('/api/auth/login').send({ email: 'member@slotbook.test', password: 'password123' })
    expect(JSON.stringify(log.mock.calls)).toContain('password123')
  })

  it('DSO-05 CORS allows any origin and credentials', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://evil.example')
    expect(res.headers['access-control-allow-origin']).toBe('*')
    expect(res.headers['access-control-allow-credentials']).toBe('true')
  })

  it('DSO-06 no security headers and the framework is advertised', async () => {
    const res = await request(app).get('/api/health')
    expect(res.headers['x-powered-by']).toBe('Express')
    expect(res.headers['strict-transport-security']).toBeUndefined()
  })
})
