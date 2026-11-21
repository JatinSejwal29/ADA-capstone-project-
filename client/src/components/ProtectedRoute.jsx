import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loading } from './ui'

export const homeFor = (role) => `/${role}`

// Blocks anonymous users and users with the wrong role (the backend enforces this too).
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading label="Restoring session..." />
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}
