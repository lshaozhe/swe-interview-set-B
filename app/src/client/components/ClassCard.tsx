import type { ClassDto } from '../../shared/schemas'

interface Props {
  cls: ClassDto
  onSelect: (id: number) => void
}

export function ClassCard({ cls, onSelect }: Props) {
  return (
    <div className="class-card" onClick={() => onSelect(cls.id)}>
      <h3>{cls.title}</h3>
      <div dangerouslySetInnerHTML={{ __html: cls.description }} />
      <p>{new Date(cls.startsAt).toLocaleString()}</p>
      <p>with {cls.instructor} · ${cls.price}</p>
      <span style={{ color: cls.spotsLeft > 0 ? 'green' : 'red' }}>{cls.spotsLeft} spots left</span>
    </div>
  )
}
