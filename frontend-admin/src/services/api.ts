import axios from 'axios'

const TOKEN_KEY   = 'cm_admin_token'
const REFRESH_KEY = 'cm_admin_refresh_token'

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// ── Request: injeta access token ──────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response: tenta refresh em 401, redireciona em falha ─────────────────────
let refreshando = false
let fila: Array<(token: string | null) => void> = []

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const original = err.config
    const isAuthEndpoint = original?.url?.includes('/auth/')
    if (err.response?.status !== 401 || isAuthEndpoint || original._refreshed) {
      return Promise.reject(err)
    }

    original._refreshed = true

    if (refreshando) {
      return new Promise((resolve, reject) => {
        fila.push((token) => {
          if (token) {
            original.headers.Authorization = `Bearer ${token}`
            resolve(api(original))
          } else {
            reject(err)
          }
        })
      })
    }

    refreshando = true
    const refreshToken = localStorage.getItem(REFRESH_KEY)

    if (!refreshToken) {
      irParaLogin()
      return Promise.reject(err)
    }

    try {
      const resp = await axios.post('/api/auth/refresh', { refreshToken })
      const novoToken = resp.data.token
      localStorage.setItem(TOKEN_KEY, novoToken)

      const auth = JSON.parse(localStorage.getItem('cm_admin_auth') ?? '{}')
      localStorage.setItem('cm_admin_auth', JSON.stringify({ ...auth, token: novoToken }))

      fila.forEach((cb) => cb(novoToken))
      fila = []
      original.headers.Authorization = `Bearer ${novoToken}`
      return api(original)
    } catch {
      fila.forEach((cb) => cb(null))
      fila = []
      irParaLogin()
      return Promise.reject(err)
    } finally {
      refreshando = false
    }
  }
)

function irParaLogin() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem('cm_admin_auth')
  window.location.href = '/login'
}

export { TOKEN_KEY, REFRESH_KEY }
