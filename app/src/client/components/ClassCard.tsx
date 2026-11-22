// INTERVIEWER-ANNOTATION-START
// [FE-02 · T1 · security] Class description rendered as raw HTML (stored XSS).
//     Look near: dangerouslySetInnerHTML
// [FE-09 · T2 · a11y] Clickable div (no keyboard access, no role); focus outline removed globally in styles.css; availability shown by colour alone.
//     Look near: onClick={() => onSelect(cls.id)}
// INTERVIEWER-ANNOTATION-END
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
