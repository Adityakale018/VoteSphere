import { createContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/authService'

export const AuthContext = createContext(null)

function parseToken(token) {
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('votesphere_token'))
  const [user, setUser] = useState(null)        // JWT payload (id, username, exp)
  const [userProfile, setUserProfile] = useState(null)  // Full DB profile (role, isvoted, name…)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      const parsed = parseToken(token)
      if (parsed && parsed.exp * 1000 > Date.now()) {
        setUser(parsed)
        // Fetch full profile to get role + isvoted
        authService.getProfile()
          .then((data) => setUserProfile(data?.User || data))
          .catch(() => setUserProfile(null))
          .finally(() => setLoading(false))
      } else {
        localStorage.removeItem('votesphere_token')
        setToken(null)
        setUser(null)
        setUserProfile(null)
        setLoading(false)
      }
    } else {
      setUser(null)
      setUserProfile(null)
      setLoading(false)
    }
  }, [token])

  const login = useCallback((newToken) => {
    localStorage.setItem('votesphere_token', newToken)
    setToken(newToken)
    setUser(parseToken(newToken))
    setLoading(true)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('votesphere_token')
    setToken(null)
    setUser(null)
    setUserProfile(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    try {
      const data = await authService.getProfile()
      setUserProfile(data?.User || data)
    } catch {
      /* ignore */
    }
  }, [])

  const isAuthenticated = Boolean(token && user)
  const isAdmin = userProfile?.role === 'admin'

  return (
    <AuthContext.Provider
      value={{
        token, user, userProfile,
        login, logout, refreshProfile,
        isAuthenticated, isAdmin, loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
