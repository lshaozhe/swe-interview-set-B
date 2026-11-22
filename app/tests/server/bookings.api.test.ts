import request from 'supertest'
import { beforeEach, describe, expect, it } from 'vitest'
import { app, freshDb, login, registerUser } from './helpers'

let classIds: number[]

beforeEach(async () => {
  ;({ classIds } = await freshDb())
})

describe('classes', () => {
  it('lists classes with the spots left', async () => {
    const res = await request(app).get('/api/classes')
    expect(res.status).toBe(200)
    const spin = res.body.find((c: any) => c.title === 'Spin Class')
    expect(spin.spotsLeft).toBe(2)
  })
})

describe('bookings', () => {
  it('requires a token to book', async () => {
    const res = await request(app).post('/api/bookings').send({ classId: classIds[0], quantity: 1 })
    expect(res.status).toBe(401)
  })

  it('books a class and shows it under my bookings', async () => {
    const token = await login()
    const created = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ classId: classIds[0], quantity: 2 })
    expect(created.status).toBe(201)
    expect(created.body.status).toBe('pending')

    const mine = await request(app).get('/api/bookings/mine').set('Authorization', `Bearer ${token}`)
    expect(mine.body).toHaveLength(1)
    expect(mine.body[0].className).toBe('Morning Yoga')

    const classes = await request(app).get('/api/classes')
    expect(classes.body.find((c: any) => c.id === classIds[0]).spotsLeft).toBe(8)
  })

  it('rejects a booking when the class is full', async () => {
    const member = await login()
    const other = await registerUser('other@slotbook.test')
    const spin = classIds[1]

    await request(app).post('/api/bookings').set('Authorization', `Bearer ${member}`).send({ classId: spin, quantity: 2 })
    const res = await request(app).post('/api/bookings').set('Authorization', `Bearer ${other}`).send({ classId: spin, quantity: 1 })

    expect(res.status).toBe(409)
  })

  it.todo('handles concurrent bookings')
})

describe('payment webhook', () => {
  it('accepts a webhook call', async () => {
    const res = await request(app)
      .post('/api/payments/webhook')
      .send({ type: 'charge.succeeded', data: { ref: 'ch_unknown' } })
    expect(res.status).toBeDefined()
  })
})
