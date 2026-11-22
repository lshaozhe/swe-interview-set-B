// INTERVIEWER-ANNOTATION-START
// [BE-09 · T2 · performance] Caller controls page size with no upper bound; offset pagination; NaN is not handled.
//     Look near: Number(req.query.limit ?? 1000)
// [DA-07 · T2 · performance] Search with a leading wildcard ILIKE cannot use a b-tree index; escaping of % and _ in user input is not handled.
//     Look near: ilike(classes.title, `%${q}%`)
// INTERVIEWER-ANNOTATION-END
import { eq, ilike } from 'drizzle-orm'
import { Router } from 'express'
import { db } from '../db/client'
import { classes } from '../db/schema'
import { bookedCount } from '../services/bookingService'

export const classesRouter = Router()

classesRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '')
  const limit = Number(req.query.limit ?? 1000)
  const page = Number(req.query.page ?? 0)

  const rows = await db
    .select()
    .from(classes)
    .where(ilike(classes.title, `%${q}%`))
    .orderBy(classes.startsAt)
    .limit(limit)
    .offset(page * limit)

  const result = []
  for (const c of rows) {
    result.push({ ...c, spotsLeft: c.capacity - (await bookedCount(c.id)) })
  }
  res.json(result)
})

classesRouter.get('/:id', async (req, res) => {
  const [cls] = await db.select().from(classes).where(eq(classes.id, Number(req.params.id)))
  if (!cls) return res.status(404).json({ error: 'Class not found' })
  res.json({ ...cls, spotsLeft: cls.capacity - (await bookedCount(cls.id)) })
})
