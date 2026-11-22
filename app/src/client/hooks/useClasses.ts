import { useQuery } from '@tanstack/react-query'
import type { ClassDto } from '../../shared/schemas'
import { api } from '../api'

export function useClasses(q: string) {
  return useQuery({
    queryKey: ['classes'],
    queryFn: () => api<ClassDto[]>(`/classes?q=${q}`)
  })
}
