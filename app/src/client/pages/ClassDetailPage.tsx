// INTERVIEWER-ANNOTATION-START
// [FE-11 · T2 · maintainability] Hand-rolled fetch in useEffect (no cleanup, no error handling) in an app that already uses TanStack Query.
//     Look near: .then(setCls)
// INTERVIEWER-ANNOTATION-END
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { ClassDto } from '../../shared/schemas'
import { api } from '../api'
import { BookingForm } from '../components/BookingForm'

export function ClassDetailPage() {
  const { id } = useParams()
  const [cls, setCls] = useState<ClassDto | null>(null)

  useEffect(() => {
    api<ClassDto>(`/classes/${id}`).then(setCls)
  }, [id])

  if (!cls) return <p>Loading...</p>

  return (
    <div>
      <h2>{cls.title}</h2>
      <p>{new Date(cls.startsAt).toLocaleDateString()}</p>
      <BookingForm classId={cls.id} price={cls.price} spotsLeft={cls.spotsLeft} />
    </div>
  )
}
