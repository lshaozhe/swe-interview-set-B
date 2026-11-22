// INTERVIEWER-ANNOTATION-START
// [SA-05 · T2 · quality] Unit tests assert which functions were called with which arguments (interactions), not outcomes.
//     Look near: toHaveBeenCalledWith({ amount: 40
// INTERVIEWER-ANNOTATION-END
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createBooking } from '../../src/server/services/bookingService'
import { emailService } from '../../src/server/services/emailService'
import { paymentProvider } from '../../src/server/services/paymentProvider'
import { freshDb } from './helpers'

vi.mock('../../src/server/services/paymentProvider', () => ({
  paymentProvider: {
    createCharge: vi.fn().mockResolvedValue({ ref: 'ch_test', status: 'pending' }),
    refund: vi.fn()
  }
}))
vi.mock('../../src/server/services/emailService', () => ({
  emailService: { send: vi.fn().mockResolvedValue(undefined) }
}))

let ids: Awaited<ReturnType<typeof freshDb>>

beforeEach(async () => {
  vi.clearAllMocks()
  ids = await freshDb()
})

describe('createBooking', () => {
  it('creates a charge for the booking total', async () => {
    await createBooking(ids.memberId, ids.classIds[0], 2)

    expect(paymentProvider.createCharge).toHaveBeenCalledTimes(1)
    expect(paymentProvider.createCharge).toHaveBeenCalledWith({ amount: 40, bookingId: expect.any(Number) })
  })

  it('sends a confirmation email', async () => {
    await createBooking(ids.memberId, ids.classIds[0], 1)

    expect(emailService.send).toHaveBeenCalledTimes(1)
    expect(emailService.send).toHaveBeenCalledWith('member@slotbook.test', 'Booking received', expect.any(String))
  })

  it('throws when the class does not exist', async () => {
    await expect(createBooking(ids.memberId, 9999, 1)).rejects.toThrow('Class not found')
  })
})
