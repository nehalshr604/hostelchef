import { createContext, useContext, useEffect, useState } from 'react'
import { signupRequest, loginRequest, getMeRequest } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // App khulte hi: token pada hai toh check karo ki abhi bhi valid hai ya nahi
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    getMeRequest()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false))
  }, [])

  async function signup(formData) {
    const data = await signupRequest(formData)
    localStorage.setItem('token', data.token)
    setUser(data.user)
  }

  async function login(formData) {
    const data = await loginRequest(formData)
    localStorage.setItem('token', data.token)
    setUser(data.user)
  }

  function logout() {
    localStorage.removeItem('token')
    sessionStorage.removeItem('hostelchef:lastGenerated') // pichle user ki AI recipes bhi hatao
    setUser(null)
  }

  // Settings se naam badla toh poori app mein naya naam
  function updateUser(newUser) {
    setUser(newUser)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}