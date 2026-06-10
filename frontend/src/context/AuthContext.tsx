import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, TOKEN_KEY, REFRESH_KEY } from '../services/api'

interface AuthState {
  token: string
  clienteId: string
  nome: string
  email: string
  perfil?: string
}

interface AuthContextValue {
  auth: AuthState | null
  login: (email: string, senha: string, registerData?: RegisterData) => Promise<void>
  devLogin: () => Promise<void>
  logout: () => Promise<void>
  isAuthenticated: boolean
}

interface RegisterData {
  nome: string
  cpf: string
  telefone?: string
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'cm_auth'

function load(): AuthState | null {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') } catch { return null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(load)

  const persist = (state: AuthState, refreshToken?: string) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    localStorage.setItem(TOKEN_KEY, state.token)
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
    setAuth(state)
  }

  const login = async (email: string, senha: string, registerData?: RegisterData) => {
    let res
    if (registerData) {
      res = await api.post('/auth/register', {
        email, senha, nome: registerData.nome, cpf: registerData.cpf, telefone: registerData.telefone,
      })
    } else {
      res = await api.post('/auth/login', { email, senha })
    }
    const d = res.data
    persist(
      { token: d.token, clienteId: d.clienteId, nome: d.nome, email: d.email, perfil: d.perfil },
      d.refreshToken
    )
  }

  const devLogin = async () => {
    const res = await api.post('/auth/dev-login', {})
    const d = res.data
    persist(
      { token: d.token, clienteId: d.clienteId, nome: d.nome, email: d.email, perfil: d.perfil },
      d.refreshToken
    )
  }

  const logout = async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY)
    try { await api.post('/auth/logout', { refreshToken }) } catch {}
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    setAuth(null)
  }

  return (
    <AuthContext.Provider value={{ auth, login, devLogin, logout, isAuthenticated: !!auth?.token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de AuthProvider')
  return ctx
}
