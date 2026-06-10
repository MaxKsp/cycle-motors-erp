import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Bike, Plus, MapPin, ChevronRight, Loader2 } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { motoService } from '../services/moto'
import { useAuth } from '../context/AuthContext'
import type { Moto } from '../types'

export function MinhasMotos() {
  const { auth } = useAuth()
  const clienteId = auth?.clienteId ?? ''

  const { data: motos = [], isLoading } = useQuery<Moto[]>({
    queryKey: ['motos', clienteId],
    queryFn: () => motoService.listarPorCliente(clienteId),
    enabled: !!clienteId,
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-preto">
        <Header />
        <main className="max-w-2xl mx-auto px-4 py-8 space-y-4">
          {[1, 2].map(i => <div key={i} className="card animate-pulse h-28" />)}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-texto">Minhas Motos</h1>
            <p className="text-xs text-subtexto mt-0.5">{motos.length} moto{motos.length !== 1 ? 's' : ''} cadastrada{motos.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/nova-moto" className="btn-primary text-sm flex items-center gap-2">
            <Plus size={16} /> Cadastrar
          </Link>
        </div>

        {motos.length === 0 ? (
          <div className="card text-center py-14">
            <Bike size={40} className="text-subtexto mx-auto mb-4" />
            <p className="text-texto font-semibold mb-1">Nenhuma moto cadastrada</p>
            <p className="text-subtexto text-sm mb-5">Cadastre sua moto para solicitar servicos</p>
            <Link to="/nova-moto" className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} /> Cadastrar moto
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {motos.map(moto => <MotoCard key={moto.id} moto={moto} />)}
          </div>
        )}
      </main>
    </div>
  )
}

function MotoCard({ moto }: { moto: Moto }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="w-14 h-14 bg-vermelho/10 border border-vermelho/30 rounded-xl flex items-center justify-center flex-shrink-0">
        <Bike size={26} className="text-vermelho" />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-texto text-lg leading-tight">
          {moto.marca} {moto.modelo}
        </h3>
        <div className="flex items-center gap-4 mt-1 flex-wrap">
          {(moto.ano || moto.anoModelo) && (
            <span className="text-gray-400 text-sm">
              {moto.ano && moto.anoModelo && moto.ano !== moto.anoModelo
                ? 'Fab. ' + moto.ano + ' / Mod. ' + moto.anoModelo
                : moto.anoModelo || moto.ano}
            </span>
          )}
          {moto.placa && (
            <span className="bg-preto-muted border border-borda text-texto text-xs font-mono px-2 py-0.5 rounded uppercase tracking-widest">
              {moto.placa}
            </span>
          )}
          {moto.cor && (
            <span className="text-gray-400 text-sm flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-gray-400" />
              {moto.cor}
            </span>
          )}
          {moto.kmAtual != null && moto.kmAtual > 0 && (
            <span className="text-gray-400 text-sm flex items-center gap-1">
              <MapPin size={12} />
              {moto.kmAtual.toLocaleString('pt-BR')} km
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <Link to={'/solicitar-previa?motoId=' + moto.id} className="btn-secondary text-xs px-3 py-1.5">
          Solicitar
        </Link>
        <Link to={'/moto/' + moto.id} className="p-2 rounded-xl text-subtexto hover:text-texto hover:bg-preto-muted transition-all">
          <ChevronRight size={18} />
        </Link>
      </div>
    </div>
  )
}
