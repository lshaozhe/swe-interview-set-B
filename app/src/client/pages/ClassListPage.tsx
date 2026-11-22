// INTERVIEWER-ANNOTATION-START
// [FE-01 · T1 · correctness] List items keyed by array index.
//     Look near: key={i}
// [FE-06 · T1 · correctness] Non-null assertion on query data; loading and error states are not rendered.
//     Look near: _.sortBy(data!, 'startsAt')
// [FE-10 · T2 · performance] Whole lodash imported for one sort; a request fires on every keystroke with no debounce.
//     Look near: import _ from 'lodash'
// INTERVIEWER-ANNOTATION-END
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
