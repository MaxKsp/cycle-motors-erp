import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Truck, Search, ChevronRight, X, Package, ArrowLeft } from 'lucide-react'
import { api } from '../services/api'

interface Fornecedor {
  id: string; nome: string; cnpj?: string; telefone?: string
  email?: string; contato?: string; observacoes?: string
}

interface Pedido {
  id: string; fornecedorId: string; fornecedorNome?: string
  numero?: string; status: string; valorTotal: number; criadoEm?: string
}

const STATUS_PEDIDO = ['RASCUNHO','ENVIADO','CONFIRMADO','RECEBIDO','CANCELADO']
const STATUS_COR: Record<string, string> = {
  RASCUNHO:   'text-subtexto bg-preto-muted border-borda',
  ENVIADO:    'text-blue-400 bg-blue-900/20 border-blue-700/40',
  CONFIRMADO: 'text-yellow-400 bg-yellow-900/20 border-yellow-700/40',
  RECEBIDO:   'text-emerald-400 bg-emerald-900/20 border-emerald-700/40',
  CANCELADO:  'text-red-400 bg-red-900/20 border-red-700/40',
}

function fmtMoeda(v?: number) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const FORM_VAZIO = { nome: '', cnpj: '', telefone: '', email: '', contato: '', observacoes: '' }

export function Fornecedores() {
  const qc = useQueryClient()
  const [q, setQ]             = useState('')
  const [showForm, setShowForm]     = useState(false)
  const [editando, setEditando]     = useState<Fornecedor | null>(null)
  const [form, setForm]             = useState(FORM_VAZIO)
  const [selecionado, setSelecionado] = useState<Fornecedor | null>(null)
  const [tabPedidos, setTabPedidos] = useState(false)

  const { data: fornecedores = [] } = useQuery<Fornecedor[]>({
    queryKey: ['fornecedores', q],
    queryFn: () => api.get('/fornecedores', { params: { q } }).then(r => r.data),
  })

  const { data: pedidos = [] } = useQuery<Pedido[]>({
    queryKey: ['pedidos', selecionado?.id],
    queryFn: () => api.get(`/fornecedores/${selecionado!.id}/pedidos`).then(r => r.data),
    enabled: !!selecionado && tabPedidos,
  })

  const { data: todosPedidos = [] } = useQuery<Pedido[]>({
    queryKey: ['todos-pedidos'],
    queryFn: () => api.get('/fornecedores/pedidos').then(r => r.data),
    enabled: !selecionado && tabPedidos,
  })

  const criarMutation = useMutation({
    mutationFn: () => api.post('/fornecedores', form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fornecedores'] }); setShowForm(false); setForm(FORM_VAZIO) },
  })

  const editarMutation = useMutation({
    mutationFn: () => api.put(`/fornecedores/${editando!.id}`, form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fornecedores'] }); setEditando(null); setForm(FORM_VAZIO) },
  })

  const deletarMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/fornecedores/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fornecedores'] }); if (selecionado) setSelecionado(null) },
  })

  const abrirEditar = (f: Fornecedor) => {
    setEditando(f)
    setForm({ nome: f.nome, cnpj: f.cnpj||'', telefone: f.telefone||'', email: f.email||'', contato: f.contato||'', observacoes: f.observacoes||'' })
  }

  const criarPedidoMutation = useMutation({
    mutationFn: () => api.post('/fornecedores/pedidos', {
      fornecedorId: selecionado!.id, status: 'RASCUNHO', itens: [] }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pedidos', selecionado?.id] }),
  })

  const atualizarStatusPedido = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.put(`/fornecedores/pedidos/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pedidos', selecionado?.id] })
      qc.invalidateQueries({ queryKey: ['todos-pedidos'] })
    },
  })

  const renderForm = (onSave: () => void, onCancel: () => void, saving: boolean) => (
    <div className="card mb-4 space-y-3">
      <input className="input" placeholder="Nome do fornecedor *" value={form.nome}
        onChange={e => setForm(p => ({...p, nome: e.target.value}))} />
      <div className="grid grid-cols-2 gap-3">
        <input className="input" placeholder="CNPJ" value={form.cnpj}
          onChange={e => setForm(p => ({...p, cnpj: e.target.value}))} />
        <input className="input" placeholder="Telefone" value={form.telefone}
          onChange={e => setForm(p => ({...p, telefone: e.target.value}))} />
        <input className="input" placeholder="E-mail" value={form.email}
          onChange={e => setForm(p => ({...p, email: e.target.value}))} />
        <input className="input" placeholder="Contato / responsável" value={form.contato}
          onChange={e => setForm(p => ({...p, contato: e.target.value}))} />
      </div>
      <textarea className="input resize-none" rows={2} placeholder="Observações"
        value={form.observacoes} onChange={e => setForm(p => ({...p, observacoes: e.target.value}))} />
      <div className="flex gap-2">
        <button onClick={onSave} disabled={!form.nome || saving} className="btn-primary">
          {saving ? 'Salvando...' : 'Salvar'}
        </button>
        <button onClick={onCancel} className="btn-ghost">Cancelar</button>
      </div>
    </div>
  )

  if (selecionado) return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setSelecionado(null)} className="btn-ghost p-2"><ArrowLeft size={18}/></button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-texto">{selecionado.nome}</h1>
          {selecionado.cnpj && <p className="text-subtexto text-xs">CNPJ: {selecionado.cnpj}</p>}
        </div>
        <button onClick={() => abrirEditar(selecionado)} className="btn-ghost text-sm">Editar</button>
        <button onClick={() => deletarMutation.mutate(selecionado.id)} className="btn-ghost text-sm text-vermelho">Excluir</button>
      </div>

      {editando?.id === selecionado.id && renderForm(
        () => editarMutation.mutate(), () => setEditando(null), editarMutation.isPending)}

      <div className="flex gap-1 mb-4 border-b border-borda">
        <button onClick={() => setTabPedidos(false)}
          className={`px-4 py-2 text-sm font-medium ${!tabPedidos ? 'text-texto border-b-2 border-vermelho' : 'text-subtexto'}`}>
          Dados
        </button>
        <button onClick={() => setTabPedidos(true)}
          className={`px-4 py-2 text-sm font-medium ${tabPedidos ? 'text-texto border-b-2 border-vermelho' : 'text-subtexto'}`}>
          Pedidos
        </button>
      </div>

      {!tabPedidos ? (
        <div className="card space-y-2 text-sm">
          {selecionado.telefone && <p className="text-subtexto">Tel: <span className="text-texto">{selecionado.telefone}</span></p>}
          {selecionado.email    && <p className="text-subtexto">Email: <span className="text-texto">{selecionado.email}</span></p>}
          {selecionado.contato  && <p className="text-subtexto">Contato: <span className="text-texto">{selecionado.contato}</span></p>}
          {selecionado.observacoes && <p className="text-subtexto">Obs: <span className="text-texto">{selecionado.observacoes}</span></p>}
        </div>
      ) : (
        <div>
          <div className="flex justify-end mb-3">
            <button onClick={() => criarPedidoMutation.mutate()} disabled={criarPedidoMutation.isPending}
              className="btn-primary"><Plus size={15}/> Novo Pedido</button>
          </div>
          {pedidos.length === 0 ? (
            <div className="card text-center py-10">
              <Package size={32} className="text-subtexto mx-auto mb-2"/>
              <p className="text-subtexto text-sm">Nenhum pedido ainda</p>
            </div>
          ) : (
            <div className="space-y-2">
              {pedidos.map(p => (
                <div key={p.id} className="card flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-texto text-sm font-medium">{p.numero || 'Pedido sem número'}</p>
                    <p className="text-subtexto text-xs">{new Date(p.criadoEm!).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <span className="text-sm font-semibold text-dourado">{fmtMoeda(p.valorTotal)}</span>
                  <select value={p.status} onChange={e => atualizarStatusPedido.mutate({ id: p.id, status: e.target.value })}
                    className={`text-xs px-2 py-1 rounded-lg border font-medium bg-transparent cursor-pointer ${STATUS_COR[p.status]}`}>
                    {STATUS_PEDIDO.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Truck size={22} className="text-dourado"/>
        <h1 className="text-xl font-bold text-texto">Fornecedores</h1>
        <div className="flex gap-2 ml-auto">
          <button onClick={() => setTabPedidos(!tabPedidos)} className="btn-ghost text-sm">
            {tabPedidos ? 'Ver Fornecedores' : 'Ver Pedidos'}
          </button>
          <button onClick={() => { setShowForm(true); setEditando(null); setForm(FORM_VAZIO) }} className="btn-primary">
            <Plus size={15}/> Novo Fornecedor
          </button>
        </div>
      </div>

      {showForm && renderForm(() => criarMutation.mutate(), () => setShowForm(false), criarMutation.isPending)}

      {!tabPedidos ? (
        <>
          <div className="relative mb-4">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtexto"/>
            <input className="input pl-9" placeholder="Buscar por nome ou CNPJ..."
              value={q} onChange={e => setQ(e.target.value)}/>
            {q && <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtexto hover:text-texto">
              <X size={14}/>
            </button>}
          </div>
          {fornecedores.length === 0 ? (
            <div className="card text-center py-12">
              <Truck size={36} className="text-subtexto mx-auto mb-3"/>
              <p className="text-subtexto text-sm">Nenhum fornecedor encontrado</p>
            </div>
          ) : (
            <div className="space-y-2">
              {fornecedores.map(f => (
                <button key={f.id} onClick={() => setSelecionado(f)}
                  className="card w-full text-left hover:border-dourado/30 transition-all flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-dourado/10 flex items-center justify-center flex-shrink-0">
                    <Truck size={18} className="text-dourado"/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-texto">{f.nome}</p>
                    <p className="text-subtexto text-xs">{f.cnpj || 'CNPJ não informado'}{f.telefone ? ' · ' + f.telefone : ''}</p>
                  </div>
                  <ChevronRight size={16} className="text-subtexto flex-shrink-0"/>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-subtexto uppercase tracking-wider mb-3">Todos os Pedidos</p>
          {todosPedidos.length === 0 ? (
            <div className="card text-center py-10">
              <Package size={32} className="text-subtexto mx-auto mb-2"/>
              <p className="text-subtexto text-sm">Nenhum pedido cadastrado</p>
            </div>
          ) : (
            todosPedidos.map(p => (
              <div key={p.id} className="card flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-texto text-sm font-medium">{p.numero || 'Pedido sem número'}</p>
                  <p className="text-subtexto text-xs">{p.fornecedorNome} · {p.criadoEm ? new Date(p.criadoEm).toLocaleDateString('pt-BR') : ''}</p>
                </div>
                <span className="text-sm font-semibold text-dourado">{fmtMoeda(p.valorTotal)}</span>
                <span className={`text-xs px-2 py-0.5 rounded-lg border font-medium ${STATUS_COR[p.status]}`}>{p.status}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
