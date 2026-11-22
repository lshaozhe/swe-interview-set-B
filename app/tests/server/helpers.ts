import request from 'supertest'
import { initDb, resetDb } from '../../src/server/db/client'
import { seedDemo } from '../../src/server/db/seed'
import { createApp } from '../../src/server/index'

export const app = createApp()

export async function freshDb() {
  await initDb()
  await resetDb()
  return seedDemo()
}

export async function login(email = 'member@slotbook.test', password = 'password123') {
  const res = await request(app).post('/api/auth/login').send({ email, password })
  return res.body.token as string
}

export async function registerUser(email: string) {
  const res = await request(app).post('/api/auth/register').send({ email, name: email, password: 'password123' })
  return res.body.token as string
}
