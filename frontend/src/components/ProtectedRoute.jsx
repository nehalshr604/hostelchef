import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Chef from './Chef'

// Login nahi hai toh /login pe bhejo, warna page dikhao
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <Chef mood="thinking" size={120} />
        <p className="text-muted">Getting your kitchen ready…</p>
      </div>
    )
  }

  if (!user) {
    // "from" yaad rakho, taaki login ke baad wahi page khule
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}

export default ProtectedRoute