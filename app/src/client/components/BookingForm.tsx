// INTERVIEWER-ANNOTATION-START
// [FE-04 · T1 · correctness] Submit button is not disabled while the mutation is pending: double click books twice.
//     Look near: <button type="submit">Book now</button>
// [FE-05 · T1 · a11y] Label not associated with its input; error shown by colour only and not announced.
//     Look near: <label>Tickets</label>
// [FE-13 · T2 · correctness] Money computed and displayed with raw floats; dates shown with toLocaleString() and no time zone.
//     Look near: Total: ${price * quantity}
// INTERVIEWER-ANNOTATION-END
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { bookingSchema, type BookingInput } from '../../shared/schemas'
import { useBook } from '../hooks/useBook'

interface Props {
  classId: number
  price: number
  spotsLeft: number
}

export function BookingForm({ classId, price, spotsLeft }: Props) {
  const form = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { classId, quantity: 1 }
  })
  const book = useBook()
  const quantity = form.watch('quantity')

  return (
    <form onSubmit={form.handleSubmit(values => book.mutate(values))}>
      <label>Tickets</label>
      <input type="number" {...form.register('quantity', { valueAsNumber: true })} />
      {form.formState.errors.quantity && (
        <span className="error" style={{ color: 'red' }}>
          {form.formState.errors.quantity.message}
        </span>
      )}
      <p>
        Total: ${price * quantity} ({spotsLeft} left)
      </p>
      <button type="submit">Book now</button>
    </form>
  )
}
