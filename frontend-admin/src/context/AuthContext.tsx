import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { api, TOKEN_KEY, REFRESH_KEY } from '../services/api'

interface AuthState { token: string; mecanicoId?: string; nome: string; email: string; perfil: string }
interface AuthContextValue {
  auth: AuthState | null
  login: (email: string, senha: string) => Promise<void>
  devLogin: () => Promise<void>
  logout: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)
const KEY = 'cm_admin_auth'

function load(): AuthState | null {
  try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null } catch { return null }
}

function persist(state: AuthState, refreshToken?: string) {
  localStorage.setItem(KEY, JSON.stringify(state))
  localStorage.setItem(TOKEN_KEY, state.token)
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(load)

  const login = useCallback(async (email: string, senha: string) => {
    const res = await api.post('/auth/login', { email, senha })
    const { token, refreshToken, mecanicoId, nome, perfil } = res.data as any
    const state: AuthState = { token, mecanicoId, nome, email, perfil }
    persist(state, refreshToken)
    setAuth(state)
  }, [])

  const devLogin = useCallback(async () => {
    const res = await api.post('/auth/dev-mecanico')
    const { token, refreshToken, mecanicoId, nome, email, perfil } = res.data as any
    const state: AuthState = { token, mecanicoId, nome, email: email ?? 'dev@cyclemotors.com', perfil: perfil ?? 'ADMIN' }
    persist(state, refreshToken)
    setAuth(state)
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY)
    try { await api.post('/auth/logout', { refreshToken }) } catch {}
    localStorage.removeItem(KEY)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    setAuth(null)
  }, [])

  return (
    <AuthContext.Provider value={{ auth, login, devLogin, logout, isAuthenticated: !!auth }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth fora de AuthProvider')
  return ctx
}
