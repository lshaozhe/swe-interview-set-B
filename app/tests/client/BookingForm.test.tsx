// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { BookingForm } from '../../src/client/components/BookingForm'
import { renderWithProviders } from './utils'

let lastBody: unknown = null
const server = setupServer(
  http.post('http://localhost/api/bookings', async ({ request }) => {
    lastBody = await request.json()
    return HttpResponse.json({ id: 1, status: 'pending' }, { status: 201 })
  })
)

beforeAll(() => server.listen())
afterEach(() => {
  server.resetHandlers()
  cleanup()
})
afterAll(() => server.close())

describe('BookingForm', () => {
  it('submits the chosen quantity for the class', async () => {
    const user = userEvent.setup()
    renderWithProviders(<BookingForm classId={3} price={20} spotsLeft={5} />)

    const input = screen.getByRole('spinbutton')
    await user.clear(input)
    await user.type(input, '2')
    await user.click(screen.getByRole('button', { name: /book now/i }))

    await waitFor(() => expect(lastBody).toEqual({ classId: 3, quantity: 2 }))
  })

  it('shows a validation error when quantity is 0', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<BookingForm classId={3} price={20} spotsLeft={5} />)

    const input = screen.getByRole('spinbutton')
    await user.clear(input)
    await user.type(input, '0')
    await user.click(screen.getByRole('button', { name: /book now/i }))

    await waitFor(() => expect(container.querySelector('.error')).not.toBeNull())
  })
})
