// INTERVIEWER-ANNOTATION-START
// [BE-01 · T1 · security] Registration trusts a 'role' field from the request body (privilege escalation / mass assignment).
//     Look near: role: role ?? 'member'
// [BE-06 · T2 · security] Login responses differ for unknown email (404) vs wrong password (401): account enumeration. No throttling.
//     Look near: No account found for that email
// [BE-07 · T2 · security] bcrypt cost factor 4 is far below a sensible work factor.
//     Look near: bcrypt.hash(password, 4)
// [BE-08 · T2 · security] 30-day token with no refresh or revocation; role claim baked into the token.
//     Look near: expiresIn: '30d'
// [DSO-01 · T1 · security] Plaintext passwords are written to the logs.
//     Look near: console.log('Login attempt', req.body)
// INTERVIEWER-ANNOTATION-END
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { eq } from 'drizzle-orm'
import jwt from 'jsonwebtoken'
import { config } from '../config'
import { db } from '../db/client'
import { users } from '../db/schema'

export const authRouter = Router()

function sign(u: { id: number; email: string; role: string }) {
  return jwt.sign({ id: u.id, email: u.email, role: u.role }, config.jwtSecret, { expiresIn: '30d' })
}

function publicUser(u: { id: number; email: string; name: string; role: string }) {
  return { id: u.id, email: u.email, name: u.name, role: u.role }
}

authRouter.post('/register', async (req, res) => {
  const { email, name, password, role } = req.body
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' })

  const existing = await db.select().from(users).where(eq(users.email, email))
  if (existing.length > 0) return res.status(409).json({ error: 'Email already registered' })

  const passwordHash = await bcrypt.hash(password, 4)
  const [user] = await db
    .insert(users)
    .values({ email, name: name ?? email, passwordHash, role: role ?? 'member' })
    .returning()

  res.status(201).json({ token: sign(user), user: publicUser(user) })
})

authRouter.post('/login', async (req, res) => {
  console.log('Login attempt', req.body)
  const { email, password } = req.body

  const [user] = await db.select().from(users).where(eq(users.email, email))
  if (!user) return res.status(404).json({ error: 'No account found for that email' })

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Wrong password' })

  res.json({ token: sign(user), user: publicUser(user) })
})
