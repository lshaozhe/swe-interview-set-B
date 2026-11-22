import { useMutation, useQuery } from '@tanstack/react-query'
import type { BookingDto } from '../../shared/schemas'
import { api } from '../api'

export function MyBookingsPage() {
  const { data } = useQuery({ queryKey: ['bookings'], queryFn: () => api<BookingDto[]>('/bookings/mine') })
  const cancel = useMutation({ mutationFn: (id: number) => api(`/bookings/${id}`, { method: 'DELETE' }) })

  return (
    <div>
      <h2>My bookings</h2>
      <ul>
        {data?.map(b => (
          <li key={b.id}>
            {b.className} · {b.status} · ${b.amount.toFixed(2)}{' '}
            <button onClick={() => cancel.mutate(b.id)}>Cancel</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
