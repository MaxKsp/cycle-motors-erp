import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const navigate = useNavigate()
  const { login, devLogin } = useAuth()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [showSenha, setShowSenha] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [tab, setTab] = useState<'login'|'register'>('login')
  // Register fields
  const [regNome, setRegNome] = useState('')
  const [regCpf, setRegCpf] = useState('')
  const [regTel, setRegTel] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setErro(''); setLoading(true)
    try {
      await login(email, senha)
      navigate('/')
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Credenciais inválidas')
    } finally { setLoading(false) }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); setErro(''); setLoading(true)
    try {
      await login(email, senha, { nome: regNome, cpf: regCpf, telefone: regTel })
      navigate('/')
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Erro ao cadastrar')
    } finally { setLoading(false) }
  }

  const handleDev = async () => {
    setErro(''); setLoading(true)
    try { await devLogin(); navigate('/') }
    catch { setErro('Backend offline. Rode mvn spring-boot:run') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-preto flex">
      {/* Painel esquerdo — visual */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-vermelho p-12">
        <div className="rounded-2xl border border-white/20 bg-black overflow-hidden px-4 py-2 inline-block">
          <img src="/logo.png" alt="Cycle Motors" className="h-14 w-auto object-contain" />
        </div>
        <div>
          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            Sua moto em<br />boas mãos.
          </h1>
          <p className="text-red-100 text-lg leading-relaxed">
            Acompanhe sua ordem de serviço em tempo real, aprove orçamentos e fique por dentro de cada etapa do reparo.
          </p>
        </div>
        <p className="text-red-200 text-sm">© 2026 Cycle Motors. Todos os direitos reservados.</p>
      </div>

      {/* Painel direito — formulário */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          {/* Logo mobile */}
          <div className="mb-8 lg:hidden">
            <div className="rounded-2xl border border-borda/60 bg-black overflow-hidden px-3 py-1.5 inline-block">
              <img src="/logo.png" alt="Cycle Motors" className="h-10 w-auto object-contain" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-texto mb-1">
            {tab === 'login' ? 'Bem-vindo de volta' : 'Criar conta'}
          </h2>
          <p className="text-subtexto mb-8">
            {tab === 'login' ? 'Entre com sua conta de cliente' : 'Cadastre-se para acompanhar suas ordens'}
          </p>

          {/* Tabs */}
          <div className="flex bg-preto-muted rounded-xl p-1 mb-6">
            {(['login','register'] as const).map(t => (
              <button key={t} onClick={() => { setTab(t); setErro('') }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === t ? 'bg-preto-light text-texto shadow-sm' : 'text-subtexto hover:text-texto'
                }`}>
                {t === 'login' ? 'Entrar' : 'Cadastrar'}
              </button>
            ))}
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="label">E-mail</label>
                <input className="input" type="email" placeholder="seu@email.com"
                  value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="label">Senha</label>
                <div className="relative">
                  <input className="input pr-11" type={showSenha ? 'text' : 'password'}
                    placeholder="••••••••" value={senha} onChange={e => setSenha(e.target.value)} required />
                  <button type="button" onClick={() => setShowSenha(!showSenha)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-subtexto hover:text-texto">
                    {showSenha ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
              </div>
              {erro && <p className="text-vermelho text-sm bg-vermelho/10 border border-vermelho/20 rounded-xl px-4 py-2.5">{erro}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                {loading ? 'Entrando...' : <><span>Entrar</span><ArrowRight size={16}/></>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="label">Nome completo</label>
                <input className="input" placeholder="João da Silva"
                  value={regNome} onChange={e => setRegNome(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">CPF</label>
                  <input className="input" placeholder="000.000.000-00"
                    value={regCpf} onChange={e => setRegCpf(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Telefone</label>
                  <input className="input" placeholder="(11) 99999-9999"
                    value={regTel} onChange={e => setRegTel(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">E-mail</label>
                <input className="input" type="email" placeholder="seu@email.com"
                  value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="label">Senha</label>
                <div className="relative">
                  <input className="input pr-11" type={showSenha ? 'text' : 'password'}
                    placeholder="Mínimo 8 caracteres" value={senha} onChange={e => setSenha(e.target.value)} required />
                  <button type="button" onClick={() => setShowSenha(!showSenha)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-subtexto hover:text-texto">
                    {showSenha ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
              </div>
              {erro && <p className="text-vermelho text-sm bg-vermelho/10 border border-vermelho/20 rounded-xl px-4 py-2.5">{erro}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                {loading ? 'Criando conta...' : <><span>Criar conta</span><ArrowRight size={16}/></>}
              </button>
            </form>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-borda" /></div>
            <div className="relative flex justify-center">
              <span className="bg-preto px-3 text-xs text-subtexto">ou</span>
            </div>
          </div>

          <button onClick={handleDev} disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl
                       border border-borda text-subtexto hover:text-texto hover:border-dourado/50
                       text-sm transition-all disabled:opacity-40">
            <Zap size={15} className="text-dourado" />
            Entrar como Dev (sem senha)
          </button>
        </div>
      </div>
    </div>
  )
}
