import { Sun, Moon, LogOut, Menu, X } from 'lucide-react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { auth, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/login') }

  const iniciais = auth?.nome
    ? auth.nome.split(' ').map((p: string) => p[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  const navLinks = [
    { to: '/',                  label: 'Acompanhar OS'    },
    { to: '/minhas-motos',      label: 'Minhas Motos'     },
    { to: '/solicitar-previa',  label: 'Solicitar Serviço' },
  ]

  return (
    <header className="bg-preto-light border-b border-borda sticky top-0 z-40 shadow-card">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="flex items-center flex-shrink-0">
          <div className="rounded-2xl border border-borda/60 bg-black overflow-hidden px-3 py-1.5">
            <img src="/logo.png" alt="Cycle Motors" className="h-8 w-auto object-contain" />
          </div>
        </Link>

        {/* Nav desktop */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150
                ${location.pathname === l.to
                  ? 'bg-vermelho/10 text-vermelho'
                  : 'text-subtexto hover:text-texto hover:bg-preto-muted'}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Ações */}
        <div className="flex items-center gap-1.5">
          {/* Toggle tema */}
          <button onClick={toggleTheme}
            className="p-2 rounded-xl text-subtexto hover:text-texto hover:bg-preto-muted transition-all"
            title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Avatar */}
          <div className="w-8 h-8 bg-dourado/15 border border-dourado/40 rounded-full
                          flex items-center justify-center text-dourado text-xs font-bold flex-shrink-0">
            {iniciais}
          </div>

          {auth?.nome && (
            <span className="hidden md:block text-sm text-texto font-medium max-w-[120px] truncate">
              {auth.nome.split(' ')[0]}
            </span>
          )}

          <button onClick={handleLogout}
            className="p-2 rounded-xl text-subtexto hover:text-vermelho hover:bg-vermelho/10 transition-all"
            title="Sair">
            <LogOut size={17} />
          </button>

          {/* Menu mobile */}
          <button className="md:hidden p-2 rounded-xl text-subtexto hover:text-texto hover:bg-preto-muted transition-all"
            onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Menu mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-borda bg-preto-light px-4 py-3 space-y-1">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${location.pathname === l.to
                  ? 'bg-vermelho/10 text-vermelho'
                  : 'text-subtexto hover:text-texto hover:bg-preto-muted'}`}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
