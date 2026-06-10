import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, XCircle, Clock, Wrench, Package, AlertCircle } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { ordemServicoService } from '../services/ordemServico'
import { api } from '../services/api'
import { GaleriaFotosCliente } from '../components/GaleriaFotosCliente'
import type { OrdemServico } from '../types'

const STATUS_ORDER = [
  'ABERTA','EM_ANALISE','AGUARDANDO_APROVACAO','APROVADA','EM_EXECUCAO','FINALIZADA','ENTREGUE'
] as const

const STATUS_LABEL: Record<string, string> = {
  ABERTA: 'Aberta', EM_ANALISE: 'Em Análise', AGUARDANDO_APROVACAO: 'Aguard. Aprovação',
  APROVADA: 'Aprovada', EM_EXECUCAO: 'Em Execução', FINALIZADA: 'Finalizada',
  ENTREGUE: 'Entregue', CANCELADA: 'Cancelada',
}

export function DetalheOS() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [showReprovar, setShowReprovar] = useState(false)
  const [motivo, setMotivo] = useState('')

  const { data: os, isLoading } = useQuery<OrdemServico>({
    queryKey: ['os-cliente', id],
    queryFn: () => ordemServicoService.buscarPorId(id!),
    enabled: !!id,
    refetchInterval: 30_000,
  })

  const { data: historico = [] } = useQuery<any[]>({
    queryKey: ['os-historico', id],
    queryFn: async () => (await api.get(`/ordens-servico/${id}/historico`)).data,
    enabled: !!id,
  })

  const aprovarMutation = useMutation({
    mutationFn: () => api.post(`/ordens-servico/${id}/aprovar`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['os-cliente', id] }),
  })

  const reprovarMutation = useMutation({
    mutationFn: () => api.post(`/ordens-servico/${id}/reprovar`, { motivo }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['os-cliente', id] }); setShowReprovar(false) },
  })

  if (isLoading) return (
    <div className="min-h-screen bg-preto"><Header />
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        {[1,2,3].map(i => <div key={i} className="card animate-pulse h-28"/>)}
      </main>
    </div>
  )

  if (!os) return null

  const cancelada = os.status === 'CANCELADA'
  const currentIdx = STATUS_ORDER.indexOf(os.status as any)

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">

        {/* Back + título */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2"><ArrowLeft size={18}/></button>
          <div>
            <h1 className="text-lg font-bold text-texto">Ordem de Serviço</h1>
            <p className="text-subtexto text-xs">
              Aberta em {new Date(os.criadaEm).toLocaleDateString('pt-BR')}
              {os.previsaoEntrega && ` · Prazo: ${new Date(os.previsaoEntrega+'T00:00:00').toLocaleDateString('pt-BR')}`}
            </p>
          </div>
          {cancelada && (
            <span className="ml-auto badge badge-cancelada">Cancelada</span>
          )}
        </div>

        {/* Status tracker */}
        {!cancelada && (
          <div className="card mb-5 overflow-x-auto">
            <div className="flex items-center gap-0 min-w-[560px]">
              {STATUS_ORDER.map((s, i) => {
                const done    = i < currentIdx
                const current = i === currentIdx
                const todo    = i > currentIdx
                return (
                  <div key={s} className="flex items-center flex-1">
                    <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                        ${done    ? 'step-done'
                        : current ? 'step-current'
                        :           'step-todo'}`}>
                        {done ? <CheckCircle2 size={15}/> : i + 1}
                      </div>
                      <span className={`text-[10px] text-center leading-tight whitespace-nowrap
                        ${current ? 'text-vermelho font-semibold' : done ? 'text-dourado' : 'text-subtexto'}`}>
                        {STATUS_LABEL[s]}
                      </span>
                    </div>
                    {i < STATUS_ORDER.length - 1 && (
                      <div className={`flex-1 h-px mx-1 ${i < currentIdx ? 'bg-dourado' : 'bg-borda'}`} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Ação de aprovação */}
        {os.status === 'AGUARDANDO_APROVACAO' && (
          <div className="card mb-5 border-orange-500/40 bg-orange-500/5">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle size={20} className="text-orange-400 flex-shrink-0 mt-0.5"/>
              <div>
                <p className="text-texto font-semibold">Orçamento aguardando sua aprovação</p>
                <p className="text-subtexto text-sm mt-0.5">
                  Total: <span className="text-dourado font-bold">
                    {Number(os.valorTotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </p>
              </div>
            </div>

            {showReprovar ? (
              <div className="space-y-3">
                <textarea className="input resize-none" rows={3}
                  placeholder="Motivo da reprovação (opcional)..."
                  value={motivo} onChange={e => setMotivo(e.target.value)} />
                <div className="flex gap-2">
                  <button onClick={() => reprovarMutation.mutate()} disabled={reprovarMutation.isPending}
                    className="btn-danger">
                    <XCircle size={16}/>
                    {reprovarMutation.isPending ? 'Reprovando...' : 'Confirmar reprovação'}
                  </button>
                  <button onClick={() => setShowReprovar(false)} className="btn-ghost">Cancelar</button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => aprovarMutation.mutate()} disabled={aprovarMutation.isPending}
                  className="btn-primary">
                  <CheckCircle2 size={16}/>
                  {aprovarMutation.isPending ? 'Aprovando...' : 'Aprovar orçamento'}
                </button>
                <button onClick={() => setShowReprovar(true)}
                  className="btn-danger">
                  <XCircle size={16}/> Reprovar
                </button>
              </div>
            )}
          </div>
        )}

        {/* Queixa + diagnóstico */}
        <div className="card mb-4">
          <p className="section-title">Problema relatado</p>
          <p className="text-texto">{os.queixaCliente}</p>
          {os.diagnostico && (
            <>
              <div className="divider" />
              <p className="section-title">Diagnóstico</p>
              <p className="text-texto">{os.diagnostico}</p>
            </>
          )}
          {os.motivoReprovacao && (
            <div className="mt-3 bg-vermelho/10 border border-vermelho/20 rounded-xl p-3 text-sm text-red-400">
              <strong>Motivo da reprovação:</strong> {os.motivoReprovacao}
            </div>
          )}
        </div>

        {/* Itens de serviço */}
        {(os.itensServico ?? []).length > 0 && (
          <div className="card mb-4">
            <p className="section-title flex items-center gap-2"><Wrench size={13}/> Serviços</p>
            <div className="space-y-2">
              {(os.itensServico ?? []).map(i => (
                <div key={i.id} className="flex justify-between text-sm py-1.5 border-b border-borda last:border-0">
                  <span className="text-texto">{i.descricao} {i.quantidade > 1 && <span className="text-subtexto">×{i.quantidade}</span>}</span>
                  <span className="text-dourado font-semibold">
                    {Number(i.subtotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Itens de peça */}
        {(os.itensPeca ?? []).length > 0 && (
          <div className="card mb-4">
            <p className="section-title flex items-center gap-2"><Package size={13}/> Peças</p>
            <div className="space-y-2">
              {(os.itensPeca ?? []).map(i => (
                <div key={i.id} className="flex justify-between text-sm py-1.5 border-b border-borda last:border-0">
                  <span className="text-texto">{i.descricao} <span className="text-subtexto">×{i.quantidade}</span></span>
                  <span className="text-dourado font-semibold">
                    {Number(i.subtotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Total */}
        {Number(os.valorTotal) > 0 && (
          <div className="card mb-4">
            <div className="flex justify-between text-sm text-subtexto mb-1">
              <span>Serviços</span>
              <span>{Number(os.valorServicos).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
            <div className="flex justify-between text-sm text-subtexto mb-3">
              <span>Peças</span>
              <span>{Number(os.valorPecas).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
            <div className="flex justify-between text-texto font-bold border-t border-borda pt-3">
              <span>Total</span>
              <span className="text-dourado text-lg">
                {Number(os.valorTotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>
          </div>
        )}

        {/* Histórico */}
        {historico.length > 0 && (
          <div className="card">
            <p className="section-title flex items-center gap-2"><Clock size={13}/> Histórico</p>
            <div className="space-y-3">
              {historico.map((h, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <div className="w-1.5 h-1.5 bg-dourado rounded-full mt-1.5 flex-shrink-0"/>
                  <div>
                    <span className="text-texto font-medium">{STATUS_LABEL[h.statusNovo] ?? h.statusNovo}</span>
                    {h.observacao && <span className="text-subtexto"> — {h.observacao}</span>}
                    <p className="text-subtexto text-xs mt-0.5">
                      {h.criadoEm ? new Date(h.criadoEm).toLocaleString('pt-BR') : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {id && <GaleriaFotosCliente osId={id} />}
      </main>
    </div>
  )
}
