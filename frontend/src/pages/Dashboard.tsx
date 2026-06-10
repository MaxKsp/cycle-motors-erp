import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ClipboardList, Plus, ChevronRight, Clock, CheckCircle2, AlertCircle, Bike, Newspaper, ExternalLink } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { AnunciosCarrossel } from '../components/AnunciosCarrossel'
import { ordemServicoService } from '../services/ordemServico'
import { useAuth } from '../context/AuthContext'
import { useNotificacoesSSE } from '../hooks/useNotificacoesSSE'
import type { OrdemServico } from '../types'

const STATUS_INFO: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  ABERTA:               { label: 'Solicitação enviada', color: 'text-blue-400',    icon: <Clock size={14}/> },
  EM_ANALISE:           { label: 'Em Análise',          color: 'text-yellow-400',  icon: <Clock size={14}/> },
  AGUARDANDO_APROVACAO: { label: 'Aguard. Aprovação',   color: 'text-orange-400',  icon: <AlertCircle size={14}/> },
  APROVADA:             { label: 'Aprovada',            color: 'text-green-400',   icon: <CheckCircle2 size={14}/> },
  EM_EXECUCAO:          { label: 'Em Execução',         color: 'text-purple-400',  icon: <Clock size={14}/> },
  FINALIZADA:           { label: 'Finalizada',          color: 'text-teal-400',    icon: <CheckCircle2 size={14}/> },
  ENTREGUE:             { label: 'Entregue',            color: 'text-emerald-400', icon: <CheckCircle2 size={14}/> },
  CANCELADA:            { label: 'Cancelada',           color: 'text-red-400',     icon: <AlertCircle size={14}/> },
}

async function fetchNoticias() {
  const r = await fetch('/api/noticias')
  if (!r.ok) throw new Error('Erro')
  return r.json()
}

export function Dashboard() {
  const { auth } = useAuth()
  const clienteId = auth?.clienteId ?? ''
  useNotificacoesSSE(clienteId)

  const { data: ordens = [], isLoading } = useQuery<OrdemServico[]>({
    queryKey: ['ordens', clienteId],
    queryFn: () => ordemServicoService.porCliente(clienteId),
    enabled: !!clienteId,
    refetchInterval: 30_000,
  })

  const { data: noticias = [], isLoading: loadNews } = useQuery<any[]>({
    queryKey: ['noticias-moto'],
    queryFn: fetchNoticias,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  })

  const ativas    = ordens.filter(o => !['ENTREGUE','CANCELADA'].includes(o.status))
  const finalizadas = ordens.filter(o => o.status === 'ENTREGUE')
  const aguardando  = ordens.filter(o => o.status === 'AGUARDANDO_APROVACAO')

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">

        {/* Saudação */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-texto">
              Olá, {auth?.nome?.split(' ')[0] ?? 'Cliente'} 👋
            </h1>
            <p className="text-subtexto mt-1">
              {ordens.length === 0 ? 'Nenhuma solicitação ainda.' : `${ativas.length} ordem${ativas.length !== 1 ? 's' : ''} em andamento`}
            </p>
          </div>
          <Link to="/solicitar-previa" className="btn-primary">
            <Plus size={18} /> Solicitar Serviço
          </Link>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="card-sm text-center">
            <p className="text-2xl font-bold text-texto">{ativas.length}</p>
            <p className="text-subtexto text-xs mt-0.5">Em andamento</p>
          </div>
          <div className="card-sm text-center">
            <p className="text-2xl font-bold text-orange-400">{aguardando.length}</p>
            <p className="text-subtexto text-xs mt-0.5">Aguard. aprovação</p>
          </div>
          <div className="card-sm text-center">
            <p className="text-2xl font-bold text-emerald-400">{finalizadas.length}</p>
            <p className="text-subtexto text-xs mt-0.5">Entregues</p>
          </div>
        </div>

        {/* Alerta aprovação pendente */}
        {aguardando.length > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <AlertCircle size={20} className="text-orange-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-orange-300 font-medium text-sm">
                {aguardando.length} ordem{aguardando.length > 1 ? 's precisam' : ' precisa'} da sua aprovação
              </p>
              <p className="text-orange-400/70 text-xs mt-0.5">Clique na OS abaixo para aprovar ou reprovar o orçamento</p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">

          {/* Anúncios consignados — 3 colunas */}
          <div className="lg:col-span-3">
            <h2 className="font-semibold text-texto flex items-center gap-2 mb-4">
              <span className="text-dourado text-sm">🏍️</span>
              Motos Consignadas
            </h2>
            <AnunciosCarrossel />
          </div>

          {/* Lista de OS — 5 colunas */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-texto flex items-center gap-2">
                <ClipboardList size={18} className="text-subtexto" />
                Minhas Solicitações
              </h2>
              <Link to="/minhas-motos" className="text-subtexto hover:text-texto text-sm transition-colors">
                Minhas motos →
              </Link>
            </div>

            {isLoading && (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="card animate-pulse h-20" />)}
              </div>
            )}

            {!isLoading && ordens.length === 0 && (
              <div className="card text-center py-12">
                <Bike size={36} className="text-subtexto mx-auto mb-3" />
                <h3 className="font-semibold text-texto mb-1">Nenhuma solicitação</h3>
                <p className="text-subtexto text-sm mb-5">Solicite uma prévia de serviço para começar</p>
                <Link to="/solicitar-previa" className="btn-primary inline-flex">
                  <Plus size={16} /> Solicitar agora
                </Link>
              </div>
            )}

            <div className="space-y-2">
              {ordens.map(os => <OSCard key={os.id} os={os} />)}
            </div>
          </div>

          {/* Notícias — 4 colunas */}
          <div className="lg:col-span-4">
            <h2 className="font-semibold text-texto flex items-center gap-2 mb-4">
              <Newspaper size={18} className="text-subtexto" />
              Notícias de Moto
            </h2>
            {loadNews ? (
              <div className="space-y-2">
                {[1,2,3,4].map(i => <div key={i} className="card animate-pulse h-16"/>)}
              </div>
            ) : noticias.length === 0 ? (
              <div className="card text-center py-6 text-subtexto text-sm">Sem notícias no momento.</div>
            ) : (
              <div className="space-y-2">
                {noticias.map((n, i) => (
                  <a key={i} href={n.link} target="_blank" rel="noopener noreferrer"
                    className="card-sm flex items-start gap-2 hover:border-dourado/30 group transition-all">
                    <div className="flex-1 min-w-0">
                      <p className="text-texto text-xs font-medium line-clamp-2 group-hover:text-dourado transition-colors leading-snug">{n.title}</p>
                      {n.pubDate && (
                        <p className="text-subtexto text-xs mt-1">
                          {new Date(n.pubDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                        </p>
                      )}
                    </div>
                    <ExternalLink size={12} className="text-subtexto flex-shrink-0 mt-0.5 group-hover:text-dourado transition-colors" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

function OSCard({ os }: { os: OrdemServico }) {
  const info = STATUS_INFO[os.status] ?? { label: os.status, color: 'text-subtexto', icon: null }
  const needsAction = os.status === 'AGUARDANDO_APROVACAO'
  const total = Number(os.valorTotal)

  return (
    <Link to={`/ordens-servico/${os.id}`}
      className={`card flex items-center gap-4 hover:border-vermelho/40 transition-all group cursor-pointer
        ${needsAction ? 'border-orange-500/40 bg-orange-500/5' : ''}`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
        ${needsAction ? 'bg-orange-500/20' : 'bg-preto-muted'}`}>
        <ClipboardList size={18} className={needsAction ? 'text-orange-400' : 'text-subtexto'} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-texto font-medium text-sm truncate">
          {os.queixaCliente.replace('[URGENTE] ','').slice(0, 60)}{os.queixaCliente.length > 60 ? '…' : ''}
        </p>
        <div className="flex items-center gap-3 mt-1 flex-wrap">
          {os.queixaCliente.startsWith('[URGENTE]') && (
            <span className="text-xs bg-vermelho/20 text-vermelho px-1.5 py-0.5 rounded font-medium">URGENTE</span>
          )}
          <span className={`flex items-center gap-1 text-xs font-medium ${info.color}`}>
            {info.icon} {info.label}
          </span>
          {os.previsaoEntrega && (
            <span className="text-subtexto text-xs">
              Prazo: {new Date(os.previsaoEntrega + 'T00:00:00').toLocaleDateString('pt-BR')}
            </span>
          )}
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        {total > 0 && (
          <p className="text-dourado font-semibold text-sm">
            {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
        )}
        <ChevronRight size={16} className="text-subtexto group-hover:text-texto transition-colors ml-auto mt-0.5" />
      </div>
    </Link>
  )
}
