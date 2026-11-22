const base = () => (import.meta.env.VITE_API_URL ?? '') + '/api'

export function getToken(): string | null {
  return localStorage.getItem('token')
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(base() + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers ?? {})
    }
  })
  return res.json()
}
