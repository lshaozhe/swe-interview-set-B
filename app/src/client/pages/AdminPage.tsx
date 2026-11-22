import { useState } from 'react'
import { api, getToken } from '../api'

function currentUser() {
  const token = getToken()
  return token ? JSON.parse(atob(token.split('.')[1])) : null
}

export function AdminPage() {
  const user = currentUser()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [capacity, setCapacity] = useState('10')
  const [price, setPrice] = useState('20')
  const [message, setMessage] = useState('')

  if (user?.role !== 'admin') return null

  async function create(e: React.FormEvent) {
    e.preventDefault()
    const res = await api('/admin/classes', {
      method: 'POST',
      body: JSON.stringify({ title, description, startsAt, capacity: Number(capacity), price: Number(price), instructor: user.email })
    })
    setMessage(res.id ? `Created class #${res.id}` : res.error)
  }

  return (
    <form onSubmit={create}>
      <h2>Add a class</h2>
      <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
      <input placeholder="Description (HTML allowed)" value={description} onChange={e => setDescription(e.target.value)} />
      <input type="datetime-local" value={startsAt} onChange={e => setStartsAt(e.target.value)} />
      <input type="number" value={capacity} onChange={e => setCapacity(e.target.value)} />
      <input type="number" value={price} onChange={e => setPrice(e.target.value)} />
      <button type="submit">Create</button>
      {message && <p>{message}</p>}
    </form>
  )
}
