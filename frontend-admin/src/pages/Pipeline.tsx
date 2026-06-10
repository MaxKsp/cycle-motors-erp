import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, ChevronRight, Calendar, AlertTriangle, Search, Filter, X } from 'lucide-react'
import { osService } from '../services/ordemServico'
import { api } from '../services/api'
import type { OrdemServico, StatusOS } from '../types'

const COLUNAS: { status: StatusOS; label: string; cor: string }[] = [
  { status: 'ABERTA',               label: 'Abertas',           cor: 'border-t-blue-500' },
  { status: 'EM_ANALISE',           label: 'Em Análise',        cor: 'border-t-yellow-500' },
  { status: 'AGUARDANDO_APROVACAO', label: 'Aguard. Aprovação', cor: 'border-t-orange-500' },
  { status: 'APROVADA',             label: 'Aprovadas',         cor: 'border-t-emerald-500' },
  { status: 'EM_EXECUCAO',          label: 'Em Execução',       cor: 'border-t-purple-500' },
  { status: 'FINALIZADA',           label: 'Finalizadas',       cor: 'border-t-teal-500' },
]

const PROXIMOS: Partial<Record<StatusOS, StatusOS>> = {
  ABERTA:               'EM_ANALISE',
  EM_ANALISE:           'AGUARDANDO_APROVACAO',
  AGUARDANDO_APROVACAO: 'APROVADA',
  APROVADA:             'EM_EXECUCAO',
  EM_EXECUCAO:          'FINALIZADA',
  FINALIZADA:           'ENTREGUE',
}

export function Pipeline() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [atualizando, setAtualizando] = useState<string | null>(null)

  const [busca, setBusca] = useState('')
  const [mecanicoFiltro, setMecanicoFiltro] = useState('')
  const [dataInicioFiltro, setDataInicioFiltro] = useState('')
  const [dataFimFiltro, setDataFimFiltro] = useState('')
  const [showFiltros, setShowFiltros] = useState(false)
  const [pagina, setPagina] = useState(1)
  const POR_PAGINA = 20

  const { data: ordens = [], isLoading, refetch } = useQuery<OrdemServico[]>({
    queryKey: ['ordens-todas'],
    queryFn: osService.listarTodas,
    refetchInterval: 30_000,
  })

  const { data: mecanicos = [] } = useQuery<any[]>({
    queryKey: ['mecanicos'],
    queryFn: async () => (await api.get('/mecanicos')).data,
  })

  const avancarMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: StatusOS }) =>
      osService.atualizarStatus(id, status),
    onMutate: ({ id }) => setAtualizando(id),
    onError: (e: any) => alert(e.response?.data?.mensagem || 'Nao foi possivel avancar o status da OS'),
    onSettled: () => { setAtualizando(null); qc.invalidateQueries({ queryKey: ['ordens-todas'] }) },
  })

  const hoje = new Date().toISOString().split('T')[0]
  const atrasada = (os: OrdemServico) =>
    os.previsaoEntrega && os.previsaoEntrega < hoje &&
    !['FINALIZADA','ENTREGUE','CANCELADA'].includes(os.status)

  const filtros_ativos = !!(busca || mecanicoFiltro || dataInicioFiltro || dataFimFiltro)

  const ordens_filtradas = useMemo(() => {
    return ordens.filter(os => {
      if (busca && !os.queixaCliente.toLowerCase().includes(busca.toLowerCase())) return false
      if (mecanicoFiltro && os.mecanicoId !== mecanicoFiltro) return false
      if (dataInicioFiltro && os.criadaEm.split('T')[0] < dataInicioFiltro) return false
      if (dataFimFiltro && os.criadaEm.split('T')[0] > dataFimFiltro) return false
      return true
    })
  }, [ordens, busca, mecanicoFiltro, dataInicioFiltro, dataFimFiltro])

  const totalPaginas = Math.max(1, Math.ceil(ordens_filtradas.length / POR_PAGINA))
  const ordens_pagina = ordens_filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  const porStatus = (status: StatusOS) => ordens_pagina.filter(o => o.status === status)

  function limparFiltros() { setBusca(''); setMecanicoFiltro(''); setDataInicioFiltro(''); setDataFimFiltro('') }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-texto">Pipeline de OS</h1>
          <p className="text-subtexto text-sm mt-0.5">
            {ordens.filter(o => !['FINALIZADA','ENTREGUE','CANCELADA'].includes(o.status)).length} ordens ativas
            {filtros_ativos && ` · ${ordens_filtradas.length} visíveis`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFiltros(!showFiltros)}
            className={`btn-ghost ${filtros_ativos ? 'text-dourado border border-dourado/40' : ''}`}>
            <Filter size={15}/> Filtros
            {filtros_ativos && <span className="bg-dourado text-black text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center">!</span>}
          </button>
          <button onClick={() => refetch()} className="btn-ghost">
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''}/>
            Atualizar
          </button>
        </div>
      </div>

      {showFiltros && (
        <div className="card mb-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-48">
              <label className="label">Busca</label>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtexto"/>
                <input className="input pl-8 text-sm" placeholder="Queixa, moto..."
                  value={busca} onChange={e => setBusca(e.target.value)}/>
              </div>
            </div>
            <div>
              <label className="label">Mecânico</label>
              <select className="input text-sm" value={mecanicoFiltro} onChange={e => setMecanicoFiltro(e.target.value)}>
                <option value="">Todos</option>
                {mecanicos.map((m: any) => <option key={m.id} value={m.id}>{m.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Abertura de</label>
              <input className="input text-sm" type="date" value={dataInicioFiltro} onChange={e => setDataInicioFiltro(e.target.value)}/>
            </div>
            <div>
              <label className="label">Abertura até</label>
              <input className="input text-sm" type="date" value={dataFimFiltro} onChange={e => setDataFimFiltro(e.target.value)}/>
            </div>
            {filtros_ativos && (
              <button onClick={limparFiltros} className="btn-ghost text-sm text-vermelho"><X size={14}/> Limpar</button>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUNAS.map(({ status, label, cor }) => {
          const lista = porStatus(status)
          return (
            <div key={status} className="flex-shrink-0 w-72">
              <div className={`card border-t-2 ${cor} mb-3`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-texto text-sm">{label}</span>
                  <span className="bg-preto-muted text-subtexto text-xs font-bold px-2 py-0.5 rounded-full">{lista.length}</span>
                </div>
              </div>
              <div className="space-y-2">
                {lista.map(os => (
                  <OSCard key={os.id} os={os}
                    atrasada={!!atrasada(os)}
                    atualizando={atualizando === os.id}
                    proximoStatus={PROXIMOS[os.status]}
                    mecanicoNome={mecanicos.find((m:any)=>m.id===os.mecanicoId)?.nome}
                    onAvancar={() => avancarMutation.mutate({ id: os.id, status: PROXIMOS[os.status]! })}
                    onDetalhes={() => navigate(`/os/${os.id}`)}
                  />
                ))}
                {lista.length === 0 && (
                  <div className="border-2 border-dashed border-borda rounded-xl p-4 text-center text-subtexto text-sm">
                    Nenhuma OS
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1}
            className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40">← Anterior</button>
          <span className="text-subtexto text-sm">
            Página {pagina} de {totalPaginas} · {ordens_filtradas.length} OS
          </span>
          <button onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas}
            className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40">Próxima →</button>
        </div>
      )}
    </div>
  )
}

function OSCard({ os, atrasada, atualizando, proximoStatus, mecanicoNome, onAvancar, onDetalhes }: {
  os: OrdemServico; atrasada: boolean; atualizando: boolean
  proximoStatus?: StatusOS; mecanicoNome?: string
  onAvancar: () => void; onDetalhes: () => void
}) {
  const label: Partial<Record<StatusOS, string>> = {
    EM_ANALISE:           '→ Analisar',
    AGUARDANDO_APROVACAO: '→ Ag. Aprovação',
    APROVADA:             '→ Aprovar',
    EM_EXECUCAO:          '→ Iniciar',
    FINALIZADA:           '→ Finalizar',
    ENTREGUE:             '✓ Entregue',
  }

  return (
    <div className={`bg-preto-light border rounded-xl p-3 transition-all
      ${atrasada ? 'border-red-800/60' : 'border-borda'} hover:border-dourado/30`}>
      {atrasada && (
        <div className="flex items-center gap-1 text-red-400 text-xs mb-2">
          <AlertTriangle size={11}/> Prazo vencido
        </div>
      )}
      <p className="text-texto text-sm font-medium line-clamp-2 mb-2">{os.queixaCliente}</p>
      {mecanicoNome && (
        <p className="text-subtexto text-xs mb-1.5 truncate">👤 {mecanicoNome}</p>
      )}
      {os.previsaoEntrega && (
        <div className="flex items-center gap-1 text-subtexto text-xs mb-2">
          <Calendar size={11}/>
          {new Date(os.previsaoEntrega + 'T00:00:00').toLocaleDateString('pt-BR')}
        </div>
      )}
      <div className="flex items-center gap-1 text-subtexto text-xs mb-3">
        <span>{new Date(os.criadaEm).toLocaleDateString('pt-BR')}</span>
        {os.valorTotal > 0 && (
          <span className="ml-auto text-dourado font-semibold">
            {Number(os.valorTotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
        )}
      </div>
      <div className="flex gap-1.5">
        {proximoStatus && (
          <button onClick={onAvancar} disabled={atualizando}
            className="flex-1 text-xs bg-preto-muted hover:bg-vermelho/20 hover:text-vermelho
                       text-subtexto py-1.5 rounded-lg transition-all disabled:opacity-40 font-medium">
            {atualizando ? '...' : (label[proximoStatus] ?? `→ ${proximoStatus}`)}
          </button>
        )}
        <button onClick={onDetalhes}
          className="p-1.5 text-subtexto hover:text-texto hover:bg-preto-muted rounded-lg transition-all">
          <ChevronRight size={14}/>
        </button>
      </div>
    </div>
  )
}
