import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Bike, Wrench, Package, Clock, CheckCircle2, XCircle, AlertCircle, Bell } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { motoService } from '../services/moto'
import { ordemServicoService } from '../services/ordemServico'
import type { OrdemServico, Moto } from '../types'

const STATUS_LABEL: Record<string, string> = {
  ABERTA: 'Aberta', EM_ANALISE: 'Em Analise', AGUARDANDO_APROVACAO: 'Aguard. Aprovacao',
  APROVADA: 'Aprovada', EM_EXECUCAO: 'Em Execucao', FINALIZADA: 'Finalizada',
  ENTREGUE: 'Entregue', CANCELADA: 'Cancelada',
}

const STATUS_COLOR: Record<string, string> = {
  ABERTA:               'text-blue-400 bg-blue-900/20 border-blue-700/40',
  EM_ANALISE:           'text-yellow-400 bg-yellow-900/20 border-yellow-700/40',
  AGUARDANDO_APROVACAO: 'text-orange-400 bg-orange-900/20 border-orange-700/40',
  APROVADA:             'text-green-400 bg-green-900/20 border-green-700/40',
  EM_EXECUCAO:          'text-purple-400 bg-purple-900/20 border-purple-700/40',
  FINALIZADA:           'text-teal-400 bg-teal-900/20 border-teal-700/40',
  ENTREGUE:             'text-emerald-400 bg-emerald-900/20 border-emerald-700/40',
  CANCELADA:            'text-red-400 bg-red-900/20 border-red-700/40',
}

function fmt(d?: string) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('pt-BR')
}

function fmtMoeda(v?: number) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function HistoricoMoto() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: moto, isLoading: loadMoto } = useQuery<Moto>({
    queryKey: ['moto', id],
    queryFn: () => motoService.buscarPorId(id!),
    enabled: !!id,
  })

  const { data: ordens = [], isLoading: loadOS } = useQuery<OrdemServico[]>({
    queryKey: ['os-moto', id],
    queryFn: () => ordemServicoService.listarPorMoto(id!),
    enabled: !!id,
  })

  const isLoading = loadMoto || loadOS

  const entregues = ordens.filter(o => o.status === 'ENTREGUE')
  const receitaTotal = entregues.reduce((sum, o) => sum + Number(o.valorTotal || 0), 0)

  if (isLoading) return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        {[1,2,3].map(i => <div key={i} className="card animate-pulse h-28" />)}
      </main>
    </div>
  )

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2">
            <ArrowLeft size={18} />
          </button>
          <div className="w-12 h-12 bg-vermelho/10 border border-vermelho/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <Bike size={22} className="text-vermelho" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-texto truncate">
              {moto ? moto.marca + ' ' + moto.modelo : 'Historico da Moto'}
            </h1>
            {moto && (
              <p className="text-subtexto text-xs mt-0.5">
                {moto.ano && moto.anoModelo && moto.ano !== moto.anoModelo
                  ? 'Fab. ' + moto.ano + ' / Mod. ' + moto.anoModelo
                  : moto.anoModelo || moto.ano || ''}
                {moto.placa ? ' \xb7 ' + moto.placa : ''}
                {moto.cor ? ' \xb7 ' + moto.cor : ''}
              </p>
            )}
          </div>
          <Link to={'/moto/' + id + '/lembretes'}
            className="btn-ghost flex items-center gap-1.5 text-sm px-3 py-1.5 flex-shrink-0">
            <Bell size={15} /> Lembretes
          </Link>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="card text-center">
            <p className="text-2xl font-bold text-texto">{ordens.length}</p>
            <p className="text-subtexto text-xs mt-0.5">Total de OS</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-emerald-400">{entregues.length}</p>
            <p className="text-subtexto text-xs mt-0.5">Concluidas</p>
          </div>
          <div className="card text-center">
            <p className="text-lg font-bold text-dourado">{fmtMoeda(receitaTotal)}</p>
            <p className="text-subtexto text-xs mt-0.5">Total investido</p>
          </div>
        </div>

        {/* Timeline de OS */}
        {ordens.length === 0 ? (
          <div className="card text-center py-14">
            <Wrench size={36} className="text-subtexto mx-auto mb-3" />
            <p className="text-texto font-medium">Nenhuma OS registrada para esta moto</p>
            <p className="text-subtexto text-sm mt-1">As ordens de servico aparecerao aqui</p>
          </div>
        ) : (
          <div className="space-y-4">
            {ordens
              .slice()
              .sort((a, b) => new Date(b.criadaEm).getTime() - new Date(a.criadaEm).getTime())
              .map(os => (
                <OSCard key={os.id} os={os} />
              ))}
          </div>
        )}
      </main>
    </div>
  )
}

function OSCard({ os }: { os: OrdemServico }) {
  const cor = STATUS_COLOR[os.status] ?? 'text-subtexto bg-preto-muted border-borda'
  const canceled = os.status === 'CANCELADA'

  return (
    <Link to={'/ordens-servico/' + os.id}
      className={'card flex flex-col gap-3 hover:border-vermelho/30 transition-all ' + (canceled ? 'opacity-60' : '')}>

      {/* Header da OS */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-texto font-medium truncate">{os.queixaCliente}</p>
          <div className="flex items-center gap-3 mt-1 text-xs text-subtexto">
            <span className="flex items-center gap-1"><Clock size={11} /> {fmt(os.criadaEm)}</span>
            {os.entregueEm && <span>Entregue: {fmt(os.entregueEm)}</span>}
          </div>
        </div>
        <span className={'text-xs px-2.5 py-1 rounded-lg border font-medium flex-shrink-0 ' + cor}>
          {STATUS_LABEL[os.status] ?? os.status}
        </span>
      </div>

      {/* Diagnostico */}
      {os.diagnostico && (
        <p className="text-subtexto text-sm border-l-2 border-dourado/40 pl-3">
          {os.diagnostico}
        </p>
      )}

      {/* Servicos + Pecas resumo */}
      {((os.itensServico ?? []).length > 0 || (os.itensPeca ?? []).length > 0) && (
        <div className="flex flex-wrap gap-2">
          {(os.itensServico ?? []).slice(0, 3).map(i => (
            <span key={i.id} className="text-xs bg-preto-muted border border-borda text-subtexto px-2 py-0.5 rounded-lg flex items-center gap-1">
              <Wrench size={10} className="text-vermelho" /> {i.descricao}
            </span>
          ))}
          {(os.itensPeca ?? []).slice(0, 2).map(i => (
            <span key={i.id} className="text-xs bg-preto-muted border border-borda text-subtexto px-2 py-0.5 rounded-lg flex items-center gap-1">
              <Package size={10} className="text-dourado" /> {i.descricao}
            </span>
          ))}
          {((os.itensServico ?? []).length + (os.itensPeca ?? []).length) > 5 && (
            <span className="text-xs text-subtexto px-2 py-0.5">+mais</span>
          )}
        </div>
      )}

      {/* Total */}
      {Number(os.valorTotal) > 0 && (
        <div className="flex justify-end border-t border-borda/50 pt-2">
          <span className="text-sm font-semibold text-texto">{fmtMoeda(Number(os.valorTotal))}</span>
        </div>
      )}

      {/* Ícone status */}
      <div className="flex justify-end">
        {os.status === 'ENTREGUE'  && <CheckCircle2 size={16} className="text-emerald-400" />}
        {os.status === 'CANCELADA' && <XCircle      size={16} className="text-red-400"     />}
        {os.status === 'ABERTA'    && <AlertCircle  size={16} className="text-blue-400"    />}
      </div>
    </Link>
  )
}
