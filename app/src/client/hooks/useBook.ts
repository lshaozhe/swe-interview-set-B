// INTERVIEWER-ANNOTATION-START
// [FE-08 · T2 · correctness] Mutations never invalidate or update cached queries; spots-left and my-bookings go stale (cancel has the same problem).
//     Look near: onSuccess: () => navigate('/bookings')
// INTERVIEWER-ANNOTATION-END
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import type { BookingInput } from '../../shared/schemas'
import { api } from '../api'

export function useBook() {
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (input: BookingInput) => api('/bookings', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: () => navigate('/bookings')
  })
}
