import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, AlertTriangle, Package, Pencil, Check, X } from 'lucide-react'
import { pecaService } from '../services/peca'
import type { Peca } from '../types'

type Modo = 'lista' | 'novo' | 'editar'

const FORM_VAZIO = { nome: '', codigo: '', categoria: '', unidade: 'UN', estoqueAtual: '', estoqueMinimo: '', valorUnitario: '' }

export function Estoque() {
  const qc = useQueryClient()
  const [busca, setBusca] = useState('')
  const [modo, setModo] = useState<Modo>('lista')
  const [editando, setEditando] = useState<Peca | null>(null)
  const [form, setForm] = useState(FORM_VAZIO)
  const [erroForm, setErroForm] = useState('')
  const [ajusteId, setAjusteId] = useState<string | null>(null)
  const [delta, setDelta] = useState('')
  const [filtroAlerta, setFiltroAlerta] = useState(false)

  const { data: todasPecas = [], isLoading } = useQuery<Peca[]>({
    queryKey: ['pecas'],
    queryFn: pecaService.listar,
    refetchInterval: 30_000,
  })

  const criarMutation = useMutation({
    mutationFn: pecaService.criar,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pecas'] }); resetForm() },
    onError: (e: any) => setErroForm(e.response?.data?.mensagem || 'Erro ao criar'),
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }: any) => pecaService.atualizar(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pecas'] }); resetForm() },
    onError: (e: any) => setErroForm(e.response?.data?.mensagem || 'Erro ao salvar'),
  })

  const ajusteMutation = useMutation({
    mutationFn: ({ id, d }: { id: string; d: number }) => pecaService.ajustarEstoque(id, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pecas'] }); setAjusteId(null); setDelta('') },
  })

  const resetForm = () => { setModo('lista'); setEditando(null); setForm(FORM_VAZIO); setErroForm('') }

  const abrirEditar = (p: Peca) => {
    setEditando(p)
    setForm({ nome: p.nome, codigo: p.codigo || '', categoria: p.categoria || '', unidade: p.unidade || 'UN',
      estoqueAtual: String(p.estoqueAtual), estoqueMinimo: String(p.estoqueMinimo), valorUnitario: String(p.valorUnitario) })
    setModo('editar')
    setErroForm('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setErroForm('')
    if (!form.nome.trim()) { setErroForm('Nome obrigatório'); return }
    if (!form.valorUnitario || parseFloat(form.valorUnitario) < 0) { setErroForm('Valor inválido'); return }
    const payload = { nome: form.nome.trim(), codigo: form.codigo || undefined, categoria: form.categoria || undefined,
      unidade: form.unidade, estoqueAtual: parseInt(form.estoqueAtual) || 0,
      estoqueMinimo: parseInt(form.estoqueMinimo) || 0, valorUnitario: parseFloat(form.valorUnitario) }
    if (modo === 'editar' && editando) editarMutation.mutate({ id: editando.id, data: payload })
    else criarMutation.mutate(payload)
  }

  const handleAjuste = (id: string) => {
    const d = parseInt(delta)
    if (isNaN(d) || d === 0) return
    ajusteMutation.mutate({ id, d })
  }

  const pecasFiltradas = todasPecas.filter(p => {
    if (filtroAlerta && p.estoqueAtual > p.estoqueMinimo) return false
    if (!busca) return true
    const q = busca.toLowerCase()
    return p.nome.toLowerCase().includes(q) || (p.codigo || '').toLowerCase().includes(q) || (p.categoria || '').toLowerCase().includes(q)
  })

  const alertas = todasPecas.filter(p => p.estoqueAtual <= p.estoqueMinimo).length

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-texto">Estoque</h1>
          <p className="text-gray-400 text-sm mt-0.5">{todasPecas.length} peças cadastradas</p>
        </div>
        {modo === 'lista' && (
          <button onClick={() => { setModo('novo'); setForm(FORM_VAZIO); setErroForm('') }} className="btn-primary">
            <Plus size={18} /> Nova Peça
          </button>
        )}
      </div>

      {/* Alertas */}
      {alertas > 0 && (
        <div onClick={() => setFiltroAlerta(!filtroAlerta)}
          className={`flex items-center gap-3 p-3 rounded-xl border mb-4 cursor-pointer transition-all
            ${filtroAlerta ? 'bg-amber-900/30 border-amber-600' : 'bg-amber-900/20 border-amber-800 hover:border-amber-600'}`}>
          <AlertTriangle size={18} className="text-amber-400 flex-shrink-0" />
          <span className="text-amber-300 text-sm">
            {alertas} peça{alertas !== 1 ? 's' : ''} com estoque baixo
            {filtroAlerta ? ' — clique para ver todas' : ' — clique para filtrar'}
          </span>
        </div>
      )}

      {/* Formulário Novo/Editar */}
      {(modo === 'novo' || modo === 'editar') && (
        <div className="card mb-6">
          <h2 className="text-texto font-semibold mb-4">{modo === 'novo' ? 'Nova Peça' : 'Editar Peça'}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="label">Nome *</label>
                <input className="input" placeholder="Ex: Filtro de Óleo" value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} />
              </div>
              <div>
                <label className="label">Código</label>
                <input className="input" placeholder="Ex: FO-001" value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))} />
              </div>
              <div>
                <label className="label">Categoria</label>
                <input className="input" placeholder="Ex: Filtros" value={form.categoria} onChange={e => setForm(p => ({ ...p, categoria: e.target.value }))} />
              </div>
              <div>
                <label className="label">Unidade</label>
                <select className="input" value={form.unidade} onChange={e => setForm(p => ({ ...p, unidade: e.target.value }))}>
                  <option value="UN">UN (Unidade)</option>
                  <option value="L">L (Litro)</option>
                  <option value="KG">KG</option>
                  <option value="M">M (Metro)</option>
                  <option value="PC">PC (Peça)</option>
                </select>
              </div>
              <div>
                <label className="label">Estoque Atual</label>
                <input className="input" type="number" min="0" value={form.estoqueAtual} onChange={e => setForm(p => ({ ...p, estoqueAtual: e.target.value }))} />
              </div>
              <div>
                <label className="label">Estoque Mínimo</label>
                <input className="input" type="number" min="0" value={form.estoqueMinimo} onChange={e => setForm(p => ({ ...p, estoqueMinimo: e.target.value }))} />
              </div>
              <div>
                <label className="label">Valor Unitário (R$)</label>
                <input className="input" type="number" min="0" step="0.01" value={form.valorUnitario} onChange={e => setForm(p => ({ ...p, valorUnitario: e.target.value }))} />
              </div>
            </div>
            {erroForm && <p className="text-red-400 text-sm">{erroForm}</p>}
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={criarMutation.isPending || editarMutation.isPending} className="btn-primary">
                {(criarMutation.isPending || editarMutation.isPending) ? 'Salvando...' : 'Salvar'}
              </button>
              <button type="button" onClick={resetForm} className="btn-ghost">Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {/* Filtro busca */}
      {modo === 'lista' && (
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input pl-9" placeholder="Buscar por nome, código ou categoria..."
            value={busca} onChange={e => setBusca(e.target.value)} />
        </div>
      )}

      {/* Tabela */}
      {isLoading ? (
        <div className="space-y-2">{[1,2,3,4].map(i => <div key={i} className="card animate-pulse h-16" />)}</div>
      ) : pecasFiltradas.length === 0 ? (
        <div className="card text-center py-14">
          <Package size={36} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">{busca || filtroAlerta ? 'Nenhuma peça encontrada' : 'Nenhuma peça cadastrada'}</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-borda text-left">
                  <th className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-4 py-3">Peça</th>
                  <th className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-4 py-3">Categoria</th>
                  <th className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-4 py-3 text-right">Estoque</th>
                  <th className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-4 py-3 text-right">Valor Unit.</th>
                  <th className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-4 py-3 text-right">Ajustar</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {pecasFiltradas.map(p => {
                  const alerta = p.estoqueAtual <= p.estoqueMinimo
                  return (
                    <tr key={p.id} className="border-b border-borda last:border-0 hover:bg-preto-muted/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {alerta && <AlertTriangle size={13} className="text-amber-400 flex-shrink-0" />}
                          <div>
                            <p className="text-texto text-sm font-medium">{p.nome}</p>
                            {p.codigo && <p className="text-gray-500 text-xs font-mono">{p.codigo}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-sm">{p.categoria || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`text-sm font-mono font-semibold ${alerta ? 'text-amber-400' : 'text-texto'}`}>
                          {p.estoqueAtual} {p.unidade || 'UN'}
                        </span>
                        <span className="text-gray-600 text-xs block">mín {p.estoqueMinimo}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-dourado text-sm font-semibold">
                        {Number(p.valorUnitario).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {ajusteId === p.id ? (
                          <div className="flex items-center justify-end gap-1">
                            <input type="number" value={delta} onChange={e => setDelta(e.target.value)}
                              className="input py-1 text-xs w-20 text-center" placeholder="±qty"
                              onKeyDown={e => { if (e.key === 'Enter') handleAjuste(p.id); if (e.key === 'Escape') { setAjusteId(null); setDelta('') } }} />
                            <button onClick={() => handleAjuste(p.id)} className="p-1.5 rounded-lg bg-dourado/20 text-dourado hover:bg-dourado/30">
                              <Check size={13} />
                            </button>
                            <button onClick={() => { setAjusteId(null); setDelta('') }} className="p-1.5 rounded-lg text-gray-500 hover:bg-preto-muted">
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => { setAjusteId(p.id); setDelta('') }}
                            className="text-xs px-2.5 py-1 rounded-lg bg-preto-muted text-gray-400 hover:text-texto hover:bg-preto-light transition-all">
                            ±
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => abrirEditar(p)} className="p-1.5 text-gray-500 hover:text-texto rounded-lg hover:bg-preto-muted transition-all">
                          <Pencil size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
