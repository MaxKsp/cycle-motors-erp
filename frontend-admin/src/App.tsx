import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { Sidebar } from './components/layout/Sidebar'
import { Login }      from './pages/Login'
import { Dashboard }  from './pages/Dashboard'
import { Pipeline }   from './pages/Pipeline'
import { OSDetalhe }  from './pages/OSDetalhe'
import { Estoque }    from './pages/Estoque'
import { Clientes }   from './pages/Clientes'
import { Financeiro } from './pages/Financeiro'
import { Agenda }     from './pages/Agenda'
import { Relatorio }  from './pages/Relatorio'
import { Lembretes }    from './pages/Lembretes'
import { Fornecedores } from './pages/Fornecedores'
import { Anuncios }     from './pages/Anuncios'

function PrivateRoute() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return (
    <div className="flex min-h-screen bg-preto">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<PrivateRoute />}>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/pipeline"  element={<Pipeline />} />
            <Route path="/os/:id"    element={<OSDetalhe />} />
            <Route path="/estoque"   element={<Estoque />} />
            <Route path="/clientes"  element={<Clientes />} />
            <Route path="/financeiro" element={<Financeiro />} />
            <Route path="/agenda"    element={<Agenda />} />
            <Route path="/relatorio"  element={<Relatorio />} />
            <Route path="/lembretes"    element={<Lembretes />} />
            <Route path="/fornecedores" element={<Fornecedores />} />
            <Route path="/anuncios"     element={<Anuncios />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  )
}
