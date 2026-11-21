import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api, { tokenStore } from '../services/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(!!tokenStore.access)

  const applySession = ({ user, profile, accessToken, refreshToken }) => {
    tokenStore.set({ accessToken, refreshToken })
    setUser(user)
    setProfile(profile)
  }

  // Restore the session on page load.
  useEffect(() => {
    if (!tokenStore.access) return
    api.get('/auth/me')
      .then((res) => { setUser(res.data.data.user); setProfile(res.data.data.profile) })
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    applySession(res.data.data)
    return res.data.data.user
  }, [])

  const register = useCallback(async (form) => {
    const res = await api.post('/auth/register', form)
    applySession(res.data.data)
    return res.data.data.user
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch { /* token may already be expired */ }
    tokenStore.clear()
    setUser(null)
    setProfile(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
