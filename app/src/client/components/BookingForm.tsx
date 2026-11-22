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
