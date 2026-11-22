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
