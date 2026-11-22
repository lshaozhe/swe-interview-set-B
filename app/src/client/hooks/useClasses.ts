// INTERVIEWER-ANNOTATION-START
// [FE-07 · T2 · correctness] Query key omits the search term, so every search shares one cache entry.
//     Look near: queryKey: ['classes']
// INTERVIEWER-ANNOTATION-END
import { useQuery } from '@tanstack/react-query'
import type { ClassDto } from '../../shared/schemas'
import { api } from '../api'

export function useClasses(q: string) {
  return useQuery({
    queryKey: ['classes'],
    queryFn: () => api<ClassDto[]>(`/classes?q=${q}`)
  })
}
