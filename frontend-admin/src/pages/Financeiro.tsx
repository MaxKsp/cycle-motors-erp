import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Plus, X, TrendingUp, TrendingDown, DollarSign, Trash2 } from 'lucide-react'
import { api } from '../services/api'

type TipoLancamento = 'RECEITA' | 'DESPESA'

interface Lancamento {
  id: string
  tipo: TipoLancamento
  descricao: string
  valor: number
  formaPagamento?: string
  dataLancamento: string
  osId?: string
}

interface Resumo {
  lancamentos: Lancamento[]
  totalReceitas: number
  totalDespesas: number
  saldo: number
}

const FORMAS = ['PIX', 'DINHEIRO', 'CARTAO_CREDITO', 'CARTAO_DEBITO', 'BOLETO', 'TRANSFERENCIA']
const FORMAS_LABEL: Record<string, string> = {
  PIX: 'PIX', DINHEIRO: 'Dinheiro', CARTAO_CREDITO: 'Cartão de Crédito',
  CARTAO_DEBITO: 'Cartão de Débito', BOLETO: 'Boleto', TRANSFERENCIA: 'Transferência',
}

function fmt(v: number) { return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }

export function Financeiro() {
  const qc = useQueryClient()
  const hoje = new Date()
  const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().split('T')[0]
  const ultimoDia   = new Date(hoje.getFullYear(), hoje.getMonth()+1, 0).toISOString().split('T')[0]

  const [dataInicio, setDataInicio] = useState(primeiroDia)
  const [dataFim,    setDataFim]    = useState(ultimoDia)
  const [tipoFiltro, setTipoFiltro] = useState<TipoLancamento | ''>('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ tipo: 'RECEITA' as TipoLancamento, descricao: '', valor: '', formaPagamento: '', dataLancamento: hoje.toISOString().split('T')[0] })
  const [erro, setErro] = useState('')

  const { data: resumo, isLoading } = useQuery<Resumo>({
    queryKey: ['financeiro', dataInicio, dataFim, tipoFiltro],
    queryFn: async () => (await api.get('/lancamentos', { params: { dataInicio, dataFim, tipo: tipoFiltro || undefined } })).data,
  })

  const criarMutation = useMutation({
    mutationFn: () => api.post('/lancamentos', {
      tipo: form.tipo,
      descricao: form.descricao,
      valor: parseFloat(form.valor),
      formaPagamento: form.formaPagamento || undefined,
      dataLancamento: form.dataLancamento,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['financeiro'] }); fecharModal() },
    onError: (e: any) => setErro(e.response?.data?.mensagem ?? 'Erro'),
  })

  const deletarMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/lancamentos/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['financeiro'] }),
  })

  function fecharModal() { setShowModal(false); setErro(''); setForm({ tipo: 'RECEITA', descricao: '', valor: '', formaPagamento: '', dataLancamento: hoje.toISOString().split('T')[0] }) }
  function salvar() {
    setErro('')
    if (!form.descricao.trim()) return setErro('Descrição obrigatória')
    if (!form.valor || isNaN(parseFloat(form.valor))) return setErro('Valor inválido')
    criarMutation.mutate()
  }

  // Chart data: agrupar por dia
  const chartData = (() => {
    if (!resumo?.lancamentos) return []
    const map: Record<string, { dia: string; receitas: number; despesas: number }> = {}
    resumo.lancamentos.forEach(l => {
      const d = l.dataLancamento.split('T')[0]
      if (!map[d]) map[d] = { dia: d.slice(8), receitas: 0, despesas: 0 }
      if (l.tipo === 'RECEITA') map[d].receitas += Number(l.valor)
      else map[d].despesas += Number(l.valor)
    })
    return Object.values(map).sort((a,b) => a.dia.localeCompare(b.dia))
  })()

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-texto">Financeiro</h1>
          <p className="text-subtexto text-sm mt-0.5">Lançamentos e relatório de caixa</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={16}/> Lançamento</button>
      </div>

      {/* Filtros */}
      <div className="card mb-6">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="label">Data início</label>
            <input className="input" type="date" value={dataInicio} onChange={e=>setDataInicio(e.target.value)}/>
          </div>
          <div>
            <label className="label">Data fim</label>
            <input className="input" type="date" value={dataFim} onChange={e=>setDataFim(e.target.value)}/>
          </div>
          <div>
            <label className="label">Tipo</label>
            <select className="input" value={tipoFiltro} onChange={e=>setTipoFiltro(e.target.value as any)}>
              <option value="">Todos</option>
              <option value="RECEITA">Receitas</option>
              <option value="DESPESA">Despesas</option>
            </select>
          </div>
          <div className="flex gap-2">
            {['mes_atual','mes_anterior','ano_atual'].map(p => {
              const labels: Record<string,string> = { mes_atual: 'Este mês', mes_anterior: 'Mês anterior', ano_atual: 'Este ano' }
              return (
                <button key={p} className="btn-ghost text-xs"
                  onClick={() => {
                    const n = new Date()
                    if (p === 'mes_atual') { setDataInicio(new Date(n.getFullYear(),n.getMonth(),1).toISOString().split('T')[0]); setDataFim(new Date(n.getFullYear(),n.getMonth()+1,0).toISOString().split('T')[0]) }
                    else if (p === 'mes_anterior') { setDataInicio(new Date(n.getFullYear(),n.getMonth()-1,1).toISOString().split('T')[0]); setDataFim(new Date(n.getFullYear(),n.getMonth(),0).toISOString().split('T')[0]) }
                    else { setDataInicio(`${n.getFullYear()}-01-01`); setDataFim(`${n.getFullYear()}-12-31`) }
                  }}>
                  {labels[p]}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-emerald-500"/>
            <span className="section-title mb-0">Receitas</span>
          </div>
          <p className="text-2xl font-bold text-emerald-500">{fmt(resumo?.totalReceitas ?? 0)}</p>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown size={16} className="text-vermelho"/>
            <span className="section-title mb-0">Despesas</span>
          </div>
          <p className="text-2xl font-bold text-vermelho">{fmt(resumo?.totalDespesas ?? 0)}</p>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign size={16} className="text-dourado"/>
            <span className="section-title mb-0">Saldo</span>
          </div>
          <p className={`text-2xl font-bold ${(resumo?.saldo ?? 0) >= 0 ? 'text-dourado' : 'text-vermelho'}`}>
            {fmt(resumo?.saldo ?? 0)}
          </p>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 1 && (
        <div className="card mb-6">
          <p className="section-title">Fluxo de caixa — por dia</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} barSize={14} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
              <XAxis dataKey="dia" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `R$${(v/1000).toFixed(1)}k`}/>
              <Tooltip formatter={(v) => fmt(Number(v))} contentStyle={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#fafafa' }}/>
              <Bar dataKey="receitas" fill="#10b981" name="Receitas" radius={[4,4,0,0]}/>
              <Bar dataKey="despesas" fill="#C0191B" name="Despesas" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tabela de lançamentos */}
      {isLoading ? (
        <div className="space-y-2">{[1,2,3].map(i=><div key={i} className="card animate-pulse h-14"/>)}</div>
      ) : !resumo?.lancamentos?.length ? (
        <div className="card text-center py-10 text-subtexto">Nenhum lançamento no período.</div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-borda">
                <th className="text-left text-xs font-semibold text-subtexto px-4 py-3">Descrição</th>
                <th className="text-left text-xs font-semibold text-subtexto px-4 py-3 hidden md:table-cell">Forma</th>
                <th className="text-left text-xs font-semibold text-subtexto px-4 py-3">Data</th>
                <th className="text-right text-xs font-semibold text-subtexto px-4 py-3">Valor</th>
                <th className="px-4 py-3 w-8"/>
              </tr>
            </thead>
            <tbody>
              {resumo.lancamentos.map(l => (
                <tr key={l.id} className="border-b border-borda/50 last:border-0 hover:bg-preto-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${l.tipo === 'RECEITA' ? 'bg-emerald-500' : 'bg-vermelho'}`}/>
                      <span className="text-texto text-sm">{l.descricao}</span>
                      {l.osId && <span className="text-subtexto text-xs">OS</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-subtexto text-xs">
                    {l.formaPagamento ? FORMAS_LABEL[l.formaPagamento] ?? l.formaPagamento : '—'}
                  </td>
                  <td className="px-4 py-3 text-subtexto text-xs">
                    {new Date(l.dataLancamento + (l.dataLancamento.includes('T') ? '' : 'T00:00:00')).toLocaleDateString('pt-BR')}
                  </td>
                  <td className={`px-4 py-3 text-right font-semibold text-sm ${l.tipo === 'RECEITA' ? 'text-emerald-500' : 'text-vermelho'}`}>
                    {l.tipo === 'DESPESA' && '−'}{fmt(l.valor)}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => { if (confirm('Excluir lançamento?')) deletarMutation.mutate(l.id) }}
                      className="p-1.5 text-subtexto hover:text-vermelho rounded-lg hover:bg-preto-muted transition-all">
                      <Trash2 size={13}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal novo lançamento */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={fecharModal}/>
          <div className="relative card w-full max-w-sm z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-texto">Novo lançamento</h2>
              <button onClick={fecharModal} className="btn-ghost p-1.5"><X size={16}/></button>
            </div>
            <div className="space-y-3">
              <div className="flex rounded-xl overflow-hidden border border-borda">
                {(['RECEITA','DESPESA'] as TipoLancamento[]).map(t => (
                  <button key={t} onClick={() => setForm(p=>({...p,tipo:t}))}
                    className={`flex-1 py-2.5 text-sm font-medium transition-all
                      ${form.tipo===t
                        ? t==='RECEITA' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-vermelho/20 text-vermelho'
                        : 'text-subtexto hover:text-texto'}`}>
                    {t === 'RECEITA' ? '↑ Receita' : '↓ Despesa'}
                  </button>
                ))}
              </div>
              <div>
                <label className="label">Descrição *</label>
                <input className="input" value={form.descricao} onChange={e=>setForm(p=>({...p,descricao:e.target.value}))} placeholder="Ex: Serviço de freios"/>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="label">Valor (R$) *</label>
                  <input className="input" type="number" min="0.01" step="0.01" value={form.valor} onChange={e=>setForm(p=>({...p,valor:e.target.value}))} placeholder="0,00"/>
                </div>
                <div className="flex-1">
                  <label className="label">Data</label>
                  <input className="input" type="date" value={form.dataLancamento} onChange={e=>setForm(p=>({...p,dataLancamento:e.target.value}))}/>
                </div>
              </div>
              <div>
                <label className="label">Forma de pagamento</label>
                <select className="input" value={form.formaPagamento} onChange={e=>setForm(p=>({...p,formaPagamento:e.target.value}))}>
                  <option value="">Selecionar...</option>
                  {FORMAS.map(f => <option key={f} value={f}>{FORMAS_LABEL[f]}</option>)}
                </select>
              </div>
              {erro && <p className="text-vermelho text-sm">{erro}</p>}
              <div className="flex gap-2 pt-1">
                <button className="btn-primary flex-1" onClick={salvar} disabled={criarMutation.isPending}>
                  {criarMutation.isPending ? 'Salvando...' : 'Registrar'}
                </button>
                <button className="btn-ghost" onClick={fecharModal}>Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
