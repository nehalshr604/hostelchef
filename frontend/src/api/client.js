const API_URL = import.meta.env.VITE_API_URL

// Har backend request isi function se jayegi
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')

  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    // Server band hai ya internet nahi
    throw new Error('Could not reach the server. Please check your connection.')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    // Backend ka message (jaise "Invalid email or password.") aage bhejo
    throw new Error(data.message || 'Something went wrong. Please try again.')
  }

  return data
}