import _ from 'lodash'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClassCard } from '../components/ClassCard'
import { useClasses } from '../hooks/useClasses'

export function ClassListPage() {
  const [q, setQ] = useState('')
  const { data } = useClasses(q)
  const navigate = useNavigate()

  const sorted = _.sortBy(data!, 'startsAt')

  return (
    <div>
      <h2>Upcoming classes</h2>
      <input placeholder="Search classes" value={q} onChange={e => setQ(e.target.value)} />
      {sorted.map((c, i) => (
        <ClassCard key={i} cls={c} onSelect={id => navigate(`/classes/${id}`)} />
      ))}
    </div>
  )
}
