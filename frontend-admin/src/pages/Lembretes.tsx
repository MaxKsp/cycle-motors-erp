import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, Calendar, Gauge, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { api } from '../services/api'

interface Lembrete {
  id: string; motoId: string; tipoServico: string; descricao?: string
  proximoKm?: number; proximaData?: string; notificado: boolean
  motoMarca?: string; motoModelo?: string; motoPlaca?: string
  clienteNome?: string
}

export function Lembretes() {
  const qc = useQueryClient()

  const { data: lembretes = [], isLoading } = useQuery<Lembrete[]>({
    queryKey: ['lembretes-admin'],
    queryFn: async () => {
      const r = await api.get('/lembretes/todos')
      return r.data
    },
    refetchInterval: 60_000,
  })

  const notificarMutation = useMutation({
    mutationFn: (id: string) => api.post(`/lembretes/${id}/notificar`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lembretes-admin'] }),
  })

  const deletarMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/lembretes/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lembretes-admin'] }),
  })

  const isVencendo = (l: Lembrete) => {
    if (!l.proximaData) return false
    const diff = (new Date(l.proximaData).getTime() - Date.now()) / 86400000
    return diff <= 7
  }

  const vencendo = lembretes.filter(isVencendo)
  const normais  = lembretes.filter(l => !isVencendo(l))

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Bell size={22} className="text-dourado"/>
        <h1 className="text-xl font-bold text-texto">Lembretes Preventivos</h1>
        {vencendo.length > 0 && (
          <span className="ml-2 bg-orange-500/20 text-orange-400 text-xs font-semibold px-2.5 py-0.5 rounded-full">
            {vencendo.length} vencendo
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card animate-pulse h-16"/>)}</div>
      ) : lembretes.length === 0 ? (
        <div className="card text-center py-12">
          <Bell size={36} className="text-subtexto mx-auto mb-3"/>
          <p className="text-subtexto text-sm">Nenhum lembrete cadastrado pelos clientes ainda.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {vencendo.length > 0 && (
            <>
              <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle size={13}/> Vencendo em 7 dias
              </p>
              {vencendo.map(l => <LembreteCard key={l.id} l={l} isVencendo
                onNotificar={() => notificarMutation.mutate(l.id)}
                onDeletar={() => deletarMutation.mutate(l.id)}/>)}
            </>
          )}
          {normais.length > 0 && (
            <>
              {vencendo.length > 0 && <p className="text-xs font-semibold text-subtexto uppercase tracking-wider mt-4">Em dia</p>}
              {normais.map(l => <LembreteCard key={l.id} l={l} isVencendo={false}
                onNotificar={() => notificarMutation.mutate(l.id)}
                onDeletar={() => deletarMutation.mutate(l.id)}/>)}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function LembreteCard({ l, isVencendo, onNotificar, onDeletar }: {
  l: Lembrete; isVencendo: boolean; onNotificar: () => void; onDeletar: () => void
}) {
  return (
    <div className={`card flex items-center gap-4 ${isVencendo ? 'border-orange-500/40 bg-orange-500/5' : ''}`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
        ${isVencendo ? 'bg-orange-500/20' : 'bg-preto-muted'}`}>
        <Bell size={18} className={isVencendo ? 'text-orange-400' : 'text-subtexto'}/>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-texto text-sm">{l.tipoServico}</p>
        <p className="text-subtexto text-xs">
          {l.clienteNome} {l.motoMarca && `· ${l.motoMarca} ${l.motoModelo}`} {l.motoPlaca && `· ${l.motoPlaca}`}
        </p>
        <div className="flex gap-3 mt-1">
          {l.proximaData && (
            <span className={`flex items-center gap-1 text-xs ${isVencendo ? 'text-orange-400 font-medium' : 'text-subtexto'}`}>
              <Calendar size={11}/> {new Date(l.proximaData + 'T00:00:00').toLocaleDateString('pt-BR')}
            </span>
          )}
          {l.proximoKm && (
            <span className="flex items-center gap-1 text-xs text-subtexto">
              <Gauge size={11}/> {l.proximoKm.toLocaleString('pt-BR')} km
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {!l.notificado && (
          <button onClick={onNotificar} title="Enviar notificação"
            className="p-2 text-subtexto hover:text-dourado transition-colors">
            <CheckCircle2 size={16}/>
          </button>
        )}
        <button onClick={onDeletar} className="p-2 text-subtexto hover:text-vermelho transition-colors">
          <Trash2 size={16}/>
        </button>
      </div>
    </div>
  )
}
