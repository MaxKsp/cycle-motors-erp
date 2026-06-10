import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { Login }                from './pages/Login'
import { Dashboard }            from './pages/Dashboard'
import { MinhasMotos }          from './pages/MinhasMotos'
import { NovaMoto }             from './pages/NovaMoto'
import { SolicitarPrevia }      from './pages/SolicitarPrevia'
import { DetalheOS }            from './pages/DetalheOS'
import { HistoricoMoto }        from './pages/HistoricoMoto'
import { LembretesPreventivos } from './pages/LembretesPreventivos'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/minhas-motos" element={<PrivateRoute><MinhasMotos /></PrivateRoute>} />
      <Route path="/nova-moto" element={<PrivateRoute><NovaMoto /></PrivateRoute>} />
      <Route path="/solicitar-previa" element={<PrivateRoute><SolicitarPrevia /></PrivateRoute>} />
      <Route path="/nova-os" element={<Navigate to="/solicitar-previa" replace />} />
      <Route path="/ordens-servico/:id" element={<PrivateRoute><DetalheOS /></PrivateRoute>} />
      <Route path="/moto/:id" element={<PrivateRoute><HistoricoMoto /></PrivateRoute>} />
      <Route path="/moto/:motoId/lembretes" element={<PrivateRoute><LembretesPreventivos /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  )
}
