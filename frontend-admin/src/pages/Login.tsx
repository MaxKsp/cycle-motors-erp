import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const { login, devLogin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [showSenha, setShowSenha] = useState(false)
  const [loading, setLoading] = useState(false)
  const [devLoading, setDevLoading] = useState(false)
  const [erro, setErro] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErro('')
    if (!email.trim() || !senha.trim()) { setErro('Preencha e-mail e senha'); return }
    setLoading(true)
    try {
      await login(email.trim(), senha)
      navigate('/dashboard')
    } catch (err: any) {
      setErro(err.response?.data?.mensagem ?? err.response?.data?.message ?? 'Credenciais inválidas')
    } finally {
      setLoading(false)
    }
  }

  async function handleDev() {
    setDevLoading(true)
    try { await devLogin(); navigate('/dashboard') }
    catch { setErro('Falha no login dev') }
    finally { setDevLoading(false) }
  }

  return (
    <div className="min-h-screen bg-preto flex">
      {/* Left — brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-96 bg-vermelho p-10">
        <div className="rounded-2xl border border-white/20 bg-black overflow-hidden px-4 py-2 inline-block">
          <img src="/logo.png" alt="Cycle Motors" className="h-14 w-auto object-contain" />
        </div>
        <div>
          <h1 className="text-white text-4xl font-black leading-tight mb-4">
            Painel<br/>Administrativo
          </h1>
          <p className="text-white/70 text-sm leading-relaxed">
            Gerencie ordens de serviço, mecânicos, estoque e finanças em um só lugar.
          </p>
        </div>
        <p className="text-white/40 text-xs">© {new Date().getFullYear()} Cycle Motors ERP</p>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 lg:hidden">
            <div className="rounded-2xl border border-borda/60 bg-black overflow-hidden px-3 py-1.5 inline-block">
              <img src="/logo.png" alt="Cycle Motors" className="h-10 w-auto object-contain" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-texto mb-1">Bem-vindo</h2>
          <p className="text-subtexto text-sm mb-8">Acesse com suas credenciais de colaborador.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">E-mail</label>
              <input className="input" type="email" autoComplete="email"
                placeholder="seu@email.com" value={email}
                onChange={e => setEmail(e.target.value)}/>
            </div>
            <div>
              <label className="label">Senha</label>
              <div className="relative">
                <input className="input pr-10" type={showSenha ? 'text' : 'password'}
                  autoComplete="current-password" placeholder="••••••••" value={senha}
                  onChange={e => setSenha(e.target.value)}/>
                <button type="button" tabIndex={-1}
                  onClick={() => setShowSenha(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-subtexto hover:text-texto">
                  {showSenha ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>

            {erro && (
              <div className="bg-vermelho/10 border border-vermelho/30 rounded-xl px-3 py-2">
                <p className="text-vermelho text-sm">{erro}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-borda"/></div>
            <div className="relative flex justify-center">
              <span className="bg-preto px-3 text-subtexto text-xs">ou</span>
            </div>
          </div>

          <button onClick={handleDev} disabled={devLoading}
            className="btn-ghost w-full border border-dashed border-borda/60 hover:border-dourado/40 text-subtexto hover:text-dourado">
            <Zap size={15}/>
            {devLoading ? 'Conectando...' : 'Login dev (mecânico)'}
          </button>

          <p className="text-subtexto text-xs text-center mt-6">
            Acesso restrito a colaboradores autorizados.
          </p>
        </div>
      </div>
    </div>
  )
}
