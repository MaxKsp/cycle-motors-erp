import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Plus, Wrench, Package, User, Check, X, Clock, FileText } from 'lucide-react'
import { GaleriaFotos } from '../components/GaleriaFotos'
import { osService } from '../services/ordemServico'
import { pecaService } from '../services/peca'
import { api } from '../services/api'
import { StatusBadge } from '../components/ui/StatusBadge'
import { imprimirOrcamento } from '../utils/orcamento'
import type { StatusOS, Peca } from '../types'

const PROXIMOS: Partial<Record<StatusOS, { status: StatusOS; label: string }>> = {
  ABERTA:               { status: 'EM_ANALISE',          label: 'Iniciar Análise' },
  EM_ANALISE:           { status: 'AGUARDANDO_APROVACAO',label: 'Enviar p/ Aprovação' },
  APROVADA:             { status: 'EM_EXECUCAO',         label: 'Iniciar Execução' },
  EM_EXECUCAO:          { status: 'FINALIZADA',          label: 'Finalizar OS' },
  FINALIZADA:           { status: 'ENTREGUE',            label: 'Marcar Entregue' },
}

export function OSDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [tabAtiva, setTabAtiva] = useState<'servicos'|'pecas'|'mecanico'|'historico'|'fotos'>('servicos')
  const [novoServico, setNovoServico] = useState({ descricao: '', valorUnitario: '', quantidade: '1' })
  const [erroServico, setErroServico] = useState('')
  const [showAddServico, setShowAddServico] = useState(false)
  const [pecaSelecionada, setPecaSelecionada] = useState<Peca | null>(null)
  const [qtdPeca, setQtdPeca] = useState('1')
  const [diagText, setDiagText] = useState('')
  const [showDiag, setShowDiag] = useState(false)
  const [mecanicoId, setMecanicoId] = useState('')

  const { data: os, isLoading } = useQuery({
    queryKey: ['os-admin', id],
    queryFn: () => osService.buscarPorId(id!),
    enabled: !!id,
  })

  const { data: pecas = [] } = useQuery<Peca[]>({
    queryKey: ['pecas'],
    queryFn: pecaService.listar,
  })

  const { data: mecanicos = [] } = useQuery<any[]>({
    queryKey: ['mecanicos'],
    queryFn: async () => (await api.get('/mecanicos')).data,
  })

  const { data: historico = [] } = useQuery<any[]>({
    queryKey: ['os-historico', id],
    queryFn: async () => (await api.get(`/ordens-servico/${id}/historico`)).data,
    enabled: !!id,
  })

  const { data: prazoData } = useQuery({
    queryKey: ['prazo', mecanicoId],
    queryFn: async () => (await api.get(`/mecanicos/${mecanicoId}/prazo`)).data,
    enabled: !!mecanicoId,
  })

  const avancarMutation = useMutation({
    mutationFn: (status: StatusOS) => osService.atualizarStatus(id!, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['os-admin', id] })
      qc.invalidateQueries({ queryKey: ['os-historico', id] })
      qc.invalidateQueries({ queryKey: ['ordens-todas'] })
    },
    onError: (e: any) => alert(e.response?.data?.mensagem || 'Nao foi possivel avancar o status da OS'),
  })

  const adicionarServicoMutation = useMutation({
    mutationFn: () => osService.adicionarServico(id!, {
      descricao: novoServico.descricao,
      valorUnitario: parseFloat(novoServico.valorUnitario),
      quantidade: parseInt(novoServico.quantidade),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['os-admin', id] })
      setNovoServico({ descricao: '', valorUnitario: '', quantidade: '1' })
      setShowAddServico(false); setErroServico('')
    },
    onError: (e: any) => setErroServico(e.response?.data?.mensagem || 'Erro'),
  })

  const adicionarPecaMutation = useMutation({
    mutationFn: () => api.post(`/ordens-servico/${id}/pecas`, {
      pecaId: pecaSelecionada!.id,
      descricao: pecaSelecionada!.nome,
      valorUnitario: pecaSelecionada!.valorUnitario,
      quantidade: parseInt(qtdPeca),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['os-admin', id] })
      qc.invalidateQueries({ queryKey: ['pecas'] })
      setPecaSelecionada(null); setQtdPeca('1')
    },
  })

  const atribuirMecanicoMutation = useMutation({
    mutationFn: () => osService.atribuirMecanico(id!, mecanicoId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['os-admin', id] }); setMecanicoId('') },
  })

  const diagMutation = useMutation({
    mutationFn: () => api.post(`/ordens-servico/${id}/diagnostico`, {
      diagnostico: diagText,
      mecanicoId: os?.mecanicoId,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['os-admin', id] }); setShowDiag(false) },
  })

  if (isLoading || !os) return (
    <div className="p-6 space-y-4">
      {[1,2,3].map(i => <div key={i} className="card animate-pulse h-24"/>)}
    </div>
  )

  const proximo = PROXIMOS[os.status]
  const podeEditar = !['CANCELADA','ENTREGUE'].includes(os.status)
  const tabs = [
    { id: 'servicos',  label: `Serviços (${os.itensServico.length})` },
    { id: 'pecas',     label: `Peças (${os.itensPeca.length})` },
    { id: 'mecanico',  label: 'Mecânico' },
    { id: 'historico', label: 'Histórico' },
    { id: 'fotos',     label: 'Fotos' },
  ] as const

  return (
    <div className="p-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-start gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2 mt-0.5"><ArrowLeft size={18}/></button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-texto">Ordem de Serviço</h1>
            <StatusBadge status={os.status}/>
          </div>
          <p className="text-subtexto text-xs mt-0.5">
            Aberta em {new Date(os.criadaEm).toLocaleDateString('pt-BR')}
            {os.previsaoEntrega && ` · Prazo: ${new Date(os.previsaoEntrega+'T00:00:00').toLocaleDateString('pt-BR')}`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={() => imprimirOrcamento(id!)}
            className="btn-ghost flex items-center gap-1.5 text-sm px-3 py-1.5"
            title="Gerar orçamento PDF">
            <FileText size={15}/> Orçamento
          </button>
          {proximo && (
            <button onClick={() => avancarMutation.mutate(proximo.status)}
              disabled={avancarMutation.isPending} className="btn-primary">
              {avancarMutation.isPending ? 'Salvando...' : proximo.label}
            </button>
          )}
        </div>
      </div>

      {/* Queixa */}
      <div className="card mb-4">
        <p className="section-title">Queixa do Cliente</p>
        <p className="text-texto">{os.queixaCliente}</p>

        {os.diagnostico ? (
          <>
            <div className="divider"/>
            <p className="section-title">Diagnóstico</p>
            <p className="text-texto">{os.diagnostico}</p>
            {podeEditar && (
              <button onClick={() => { setDiagText(os.diagnostico!); setShowDiag(!showDiag) }}
                className="btn-ghost text-xs mt-2">Editar</button>
            )}
          </>
        ) : podeEditar && (
          <button onClick={() => setShowDiag(!showDiag)}
            className="btn-ghost text-xs mt-3">+ Adicionar diagnóstico</button>
        )}

        {showDiag && (
          <div className="mt-3 space-y-2">
            <textarea className="input resize-none" rows={3} value={diagText}
              onChange={e => setDiagText(e.target.value)} placeholder="Descreva o diagnóstico..."/>
            <div className="flex gap-2">
              <button onClick={() => diagMutation.mutate()} disabled={diagMutation.isPending} className="btn-primary text-sm py-1.5">
                {diagMutation.isPending ? 'Salvando...' : 'Salvar'}
              </button>
              <button onClick={() => setShowDiag(false)} className="btn-ghost text-sm">Cancelar</button>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-preto-muted rounded-xl p-1 mb-4">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTabAtiva(t.id)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all
              ${tabAtiva === t.id ? 'bg-preto-light text-texto shadow-sm' : 'text-subtexto hover:text-texto'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Serviços */}
      {tabAtiva === 'servicos' && (
        <div className="card">
          {podeEditar && !showAddServico && (
            <button onClick={() => setShowAddServico(true)}
              className="btn-ghost w-full justify-center text-sm mb-3 border border-dashed border-borda hover:border-dourado/40">
              <Plus size={15}/> Adicionar serviço
            </button>
          )}
          {showAddServico && (
            <div className="bg-preto-muted rounded-xl p-3 mb-3 space-y-2">
              <input className="input text-sm" placeholder="Descrição do serviço"
                value={novoServico.descricao} onChange={e => setNovoServico(p=>({...p,descricao:e.target.value}))}/>
              <div className="flex gap-2">
                <input className="input text-sm" type="number" min="0.01" step="0.01" placeholder="Valor (R$)"
                  value={novoServico.valorUnitario} onChange={e => setNovoServico(p=>({...p,valorUnitario:e.target.value}))}/>
                <input className="input text-sm w-20" type="number" min="1" placeholder="Qtd"
                  value={novoServico.quantidade} onChange={e => setNovoServico(p=>({...p,quantidade:e.target.value}))}/>
              </div>
              {erroServico && <p className="text-vermelho text-xs">{erroServico}</p>}
              <div className="flex gap-2">
                <button onClick={() => {
                  if (!novoServico.descricao.trim()) { setErroServico('Descrição obrigatória'); return }
                  if (!novoServico.valorUnitario) { setErroServico('Valor inválido'); return }
                  adicionarServicoMutation.mutate()
                }} disabled={adicionarServicoMutation.isPending} className="btn-primary text-sm py-1.5">
                  {adicionarServicoMutation.isPending ? 'Adicionando...' : 'Adicionar'}
                </button>
                <button onClick={() => setShowAddServico(false)} className="btn-ghost text-sm"><X size={14}/></button>
              </div>
            </div>
          )}
          {os.itensServico.length === 0 ? (
            <p className="text-subtexto text-sm text-center py-4">Nenhum serviço adicionado.</p>
          ) : (
            <div className="space-y-1">
              {os.itensServico.map(i => (
                <div key={i.id} className="flex justify-between items-center text-sm py-2 border-b border-borda last:border-0">
                  <div className="flex items-center gap-2">
                    <Wrench size={13} className="text-subtexto flex-shrink-0"/>
                    <span className="text-texto">{i.descricao} {i.quantidade > 1 && <span className="text-subtexto">×{i.quantidade}</span>}</span>
                  </div>
                  <span className="text-dourado font-semibold">
                    {Number(i.subtotal).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Peças */}
      {tabAtiva === 'pecas' && (
        <div className="card">
          {podeEditar && (
            <div className="mb-4 space-y-2">
              <select className="input" value={pecaSelecionada?.id ?? ''}
                onChange={e => setPecaSelecionada(pecas.find(p=>p.id===e.target.value) ?? null)}>
                <option value="">Selecionar peça do estoque...</option>
                {pecas.filter(p=>p.ativa && p.estoqueAtual > 0).map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nome} — estoque: {p.estoqueAtual} — R$ {Number(p.valorUnitario).toFixed(2)}
                  </option>
                ))}
              </select>
              {pecaSelecionada && (
                <div className="flex gap-2 items-center">
                  <input className="input w-24 text-sm" type="number" min="1"
                    max={pecaSelecionada.estoqueAtual} value={qtdPeca}
                    onChange={e => setQtdPeca(e.target.value)} placeholder="Qtd"/>
                  <span className="text-subtexto text-sm">
                    = {(pecaSelecionada.valorUnitario * parseInt(qtdPeca||'1')).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
                  </span>
                  <button onClick={() => adicionarPecaMutation.mutate()}
                    disabled={adicionarPecaMutation.isPending} className="btn-primary text-sm py-1.5 ml-auto">
                    <Plus size={14}/> Adicionar
                  </button>
                </div>
              )}
            </div>
          )}
          {os.itensPeca.length === 0 ? (
            <p className="text-subtexto text-sm text-center py-4">Nenhuma peça adicionada.</p>
          ) : (
            <div className="space-y-1">
              {os.itensPeca.map(i => (
                <div key={i.id} className="flex justify-between items-center text-sm py-2 border-b border-borda last:border-0">
                  <div className="flex items-center gap-2">
                    <Package size={13} className="text-subtexto flex-shrink-0"/>
                    <span className="text-texto">{i.descricao} <span className="text-subtexto">×{i.quantidade}</span></span>
                  </div>
                  <span className="text-dourado font-semibold">
                    {Number(i.subtotal).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
                  </span>
                </div>
              ))}
            </div>
          )}
          {/* Total */}
          {(os.itensServico.length > 0 || os.itensPeca.length > 0) && (
            <div className="border-t border-borda pt-3 mt-3 flex justify-between font-bold">
              <span className="text-texto">Total</span>
              <span className="text-dourado">
                {Number(os.valorTotal).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Tab: Mecânico */}
      {tabAtiva === 'mecanico' && (
        <div className="card space-y-4">
          {os.mecanicoId && (
            <div className="bg-preto-muted rounded-xl p-3">
              <p className="section-title">Mecânico atribuído</p>
              <div className="flex items-center gap-2">
                <User size={16} className="text-dourado"/>
                <span className="text-texto font-medium">
                  {mecanicos.find((m:any)=>m.id===os.mecanicoId)?.nome ?? os.mecanicoId}
                </span>
              </div>
            </div>
          )}
          {podeEditar && (
            <div className="space-y-3">
              <p className="section-title">{os.mecanicoId ? 'Reatribuir mecânico' : 'Atribuir mecânico'}</p>
              <select className="input" value={mecanicoId} onChange={e => setMecanicoId(e.target.value)}>
                <option value="">Selecionar mecânico...</option>
                {mecanicos.map((m:any) => (
                  <option key={m.id} value={m.id}>
                    {m.nome} ({m.osAtivas} OS ativa{m.osAtivas !== 1 ? 's' : ''})
                  </option>
                ))}
              </select>
              {prazoData && (
                <div className="bg-dourado/10 border border-dourado/30 rounded-xl p-3 text-sm">
                  <p className="text-dourado font-semibold">Prazo sugerido: {new Date(prazoData.prazoSugerido+'T00:00:00').toLocaleDateString('pt-BR')}</p>
                  <p className="text-subtexto text-xs mt-0.5">{prazoData.osNaFila} OS na fila deste mecânico</p>
                </div>
              )}
              <button onClick={() => atribuirMecanicoMutation.mutate()}
                disabled={!mecanicoId || atribuirMecanicoMutation.isPending} className="btn-primary">
                <Check size={15}/>
                {atribuirMecanicoMutation.isPending ? 'Atribuindo...' : 'Atribuir'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab: Fotos */}
      {tabAtiva === 'fotos' && id && (
        <div className="card">
          <GaleriaFotos osId={id} />
        </div>
      )}

      {/* Tab: Histórico */}
      {tabAtiva === 'historico' && (
        <div className="card">
          {historico.length === 0 ? (
            <p className="text-subtexto text-sm text-center py-4">Sem histórico registrado.</p>
          ) : (
            <div className="space-y-4">
              {historico.map((h:any, i:number) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 bg-dourado rounded-full mt-1.5 flex-shrink-0"/>
                    {i < historico.length - 1 && <div className="w-px flex-1 bg-borda mt-1"/>}
                  </div>
                  <div className="pb-3">
                    <p className="text-texto text-sm font-medium">{h.statusNovo?.replace('_',' ')}</p>
                    {h.observacao && <p className="text-subtexto text-xs mt-0.5">{h.observacao}</p>}
                    {h.criadoEm && (
                      <p className="text-subtexto text-xs mt-1 flex items-center gap-1">
                        <Clock size={11}/> {new Date(h.criadoEm).toLocaleString('pt-BR')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
