// INTERVIEWER-ANNOTATION-START
// [FE-12 · T2 · security] 30-day JWT in localStorage; the admin page is hidden by decoding the token on the client.
//     Look near: localStorage.setItem('token', res.token)
// INTERVIEWER-ANNOTATION-END
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const body = mode === 'login' ? { email, password } : { email, name, password, role: 'member' }
    const res = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(body) })
    if (res.token) {
      localStorage.setItem('token', res.token)
      navigate('/')
    } else {
      setError(res.error)
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{mode === 'login' ? 'Log in' : 'Create account'}</h2>
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      {mode === 'register' && <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />}
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button type="submit">{mode === 'login' ? 'Log in' : 'Sign up'}</button>
      <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Need an account?' : 'Have an account?'}
      </button>
    </form>
  )
}
