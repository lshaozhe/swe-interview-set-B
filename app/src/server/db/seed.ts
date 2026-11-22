import bcrypt from 'bcryptjs'
import { db } from './client'
import { classes, users } from './schema'

const hours = (h: number) => new Date(Date.now() + h * 3600 * 1000)

export async function seedDemo() {
  const passwordHash = bcrypt.hashSync('password123', 4)
  const [admin, member] = await db
    .insert(users)
    .values([
      { email: 'admin@slotbook.test', name: 'Ada Admin', passwordHash, role: 'admin' },
      { email: 'member@slotbook.test', name: 'Mo Member', passwordHash, role: 'member' }
    ])
    .returning()

  const created = await db
    .insert(classes)
    .values([
      { title: 'Morning Yoga', description: 'Gentle flow for all levels', startsAt: hours(72), capacity: 10, price: 20, instructor: 'Priya' },
      { title: 'Spin Class', description: 'High energy, <b>bring a towel</b>', startsAt: hours(48), capacity: 2, price: 15.5, instructor: 'Marcus' },
      { title: 'Pottery Workshop', description: '<b>Hands-on</b> wheel throwing', startsAt: hours(120), capacity: 1, price: 33.33, instructor: 'Lena' },
      { title: 'Evening Boxing', description: 'Technique and conditioning', startsAt: hours(10), capacity: 5, price: 25, instructor: 'Dev' }
    ])
    .returning()

  return { adminId: admin.id, memberId: member.id, classIds: created.map(c => c.id) }
}
