import { randomUUID } from 'node:crypto'

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Stand-in for a hosted payments API (charges settle asynchronously via webhook).
export const paymentProvider = {
  async createCharge(_input: { amount: number; bookingId: number }) {
    await sleep(10)
    return { ref: `ch_${randomUUID().slice(0, 8)}`, status: 'pending' as const }
  },
  async refund(_input: { ref: string; amount: number }) {
    await sleep(10)
    return { ref: `re_${randomUUID().slice(0, 8)}` }
  }
}
