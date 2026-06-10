import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Kanban, Package, Users, Wallet, LogOut, Sun, Moon, CalendarDays, FileText, Bell, Truck, Tag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

const NAV = [
  { to: '/',           icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/pipeline',   icon: Kanban,          label: 'Pipeline OS' },
  { to: '/agenda',     icon: CalendarDays,    label: 'Agenda'      },
  { to: '/estoque',    icon: Package,         label: 'Estoque'     },
  { to: '/clientes',   icon: Users,           label: 'Clientes'    },
  { to: '/financeiro', icon: Wallet,          label: 'Financeiro'  },
  { to: '/relatorio',  icon: FileText,        label: 'Relat\u00f3rio'   },
  { to: '/lembretes',    icon: Bell,  label: 'Lembretes'   },
  { to: '/fornecedores', icon: Truck, label: 'Fornecedores' },
  { to: '/anuncios',     icon: Tag,   label: 'Anúncios'    },
]

export function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { auth, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const iniciais = auth?.nome
    ? auth.nome.split(' ').map((p: string) => p[0]).slice(0, 2).join('').toUpperCase()
    : 'M'

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-preto-light border-r border-borda
                      flex flex-col z-30 shadow-card">

      {/* Logo */}
      <div className="px-4 py-4 border-b border-borda">
        <div className="rounded-2xl border border-borda/60 bg-black overflow-hidden px-3 py-2">
          <img src="/logo.png" alt="Cycle Motors" className="h-10 w-auto object-contain mx-auto" />
        </div>
        <p className="text-center text-xs text-subtexto mt-2">Painel Interno</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="section-title px-2 mb-3">Menu</p>
        {NAV.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to
          return (
            <Link key={to} to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                ${active
                  ? 'bg-vermelho text-white shadow-sm'
                  : 'text-subtexto hover:text-texto hover:bg-preto-muted'}`}>
              <Icon size={17} className={active ? 'text-white' : ''} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-borda space-y-2">
        {/* Toggle tema */}
        <button onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                     text-subtexto hover:text-texto hover:bg-preto-muted transition-all">
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          {theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
        </button>

        {/* Usu\u00e1rio */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-preto-muted/50">
          <div className="w-8 h-8 bg-dourado/20 border border-dourado/40 rounded-full
                          flex items-center justify-center text-dourado text-xs font-bold flex-shrink-0">
            {iniciais}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-texto text-sm font-medium truncate">{auth?.nome ?? 'Mec\u00e2nico'}</p>
            <p className="text-subtexto text-xs truncate">{auth?.perfil ?? 'MECANICO'}</p>
          </div>
          <button onClick={handleLogout}
            className="p-1.5 rounded-lg text-subtexto hover:text-vermelho hover:bg-vermelho/10 transition-all"
            title="Sair">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
