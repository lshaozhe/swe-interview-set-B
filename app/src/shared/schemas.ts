// INTERVIEWER-ANNOTATION-START
// [SA-03 · T2 · maintainability] A shared contract exists but only the client uses it; the server re-implements (and weakens) the rules, so they will drift.
//     Look near: export const bookingSchema
// INTERVIEWER-ANNOTATION-END
import { z } from 'zod'

export const bookingSchema = z.object({
  classId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(10)
})
export type BookingInput = z.infer<typeof bookingSchema>

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1)
})

export const registerSchema = z.object({
  email: z.email(),
  name: z.string().min(1),
  password: z.string().min(6)
})

export interface ClassDto {
  id: number
  title: string
  description: string
  startsAt: string
  capacity: number
  price: number
  instructor: string
  spotsLeft: number
}

export interface BookingDto {
  id: number
  userId: number
  classId: number
  status: 'pending' | 'confirmed' | 'cancelled'
  quantity: number
  amount: number
  createdAt: string
  className?: string
}
