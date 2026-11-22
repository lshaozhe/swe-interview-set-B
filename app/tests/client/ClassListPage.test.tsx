// INTERVIEWER-ANNOTATION-START
// [FE-14 · T2 · quality] Component tests select by CSS class and count nodes; no test covers search, errors or the empty state, so FE-07 and FE-06 go unnoticed.
//     Look near: .class-card
// INTERVIEWER-ANNOTATION-END
// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { ClassListPage } from '../../src/client/pages/ClassListPage'
import { renderWithProviders } from './utils'

const classes = [
  { id: 1, title: 'Morning Yoga', description: 'Gentle', startsAt: '2026-12-01T09:00:00.000Z', capacity: 10, price: 20, instructor: 'Priya', spotsLeft: 3 },
  { id: 2, title: 'Spin Class', description: 'Fast', startsAt: '2026-12-02T09:00:00.000Z', capacity: 2, price: 15, instructor: 'Marcus', spotsLeft: 0 }
]

const server = setupServer(http.get('http://localhost/api/classes', () => HttpResponse.json(classes)))

beforeAll(() => server.listen())
afterEach(() => {
  server.resetHandlers()
  cleanup()
})
afterAll(() => server.close())

describe('ClassListPage', () => {
  it('renders a card for each class', async () => {
    renderWithProviders(<ClassListPage />)

    expect(await screen.findByText('Morning Yoga')).toBeInTheDocument()
    expect(screen.getByText('Spin Class')).toBeInTheDocument()
  })

  it('renders the correct number of cards', async () => {
    const { container } = renderWithProviders(<ClassListPage />)

    await screen.findByText('Morning Yoga')
    expect(container.querySelectorAll('.class-card').length).toBe(2)
  })
})
