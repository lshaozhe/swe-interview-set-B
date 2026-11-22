import { Router } from 'express'
import { db } from '../db/client'
import { classes } from '../db/schema'
import { requireAdmin, requireAuth } from '../middleware/auth'

export const adminRouter = Router()

adminRouter.use(requireAuth, requireAdmin)

adminRouter.post('/classes', async (req, res) => {
  const { title, description, startsAt, capacity, price, instructor } = req.body
  const [created] = await db
    .insert(classes)
    .values({ title, description, startsAt: new Date(startsAt), capacity, price, instructor })
    .returning()
  res.status(201).json(created)
})
