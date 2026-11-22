import { integer, pgTable, real, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('member')
})

export const classes = pgTable('classes', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  startsAt: timestamp('starts_at').notNull(),
  capacity: integer('capacity').notNull(),
  price: real('price').notNull(),
  instructor: text('instructor').notNull().default('')
})

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  classId: integer('class_id').notNull().references(() => classes.id),
  status: text('status').notNull().default('pending'),
  quantity: integer('quantity').notNull().default(1),
  amount: real('amount').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow()
})

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id').notNull().references(() => bookings.id),
  providerRef: text('provider_ref').notNull(),
  status: text('status').notNull().default('pending'),
  amount: real('amount').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow()
})
