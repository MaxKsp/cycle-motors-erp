import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Plus, X, ChevronRight, Phone, Mail, User, Edit2 } from 'lucide-react'
import { api } from '../services/api'

interface Cliente {
  id: string
  nome: string
  email: string
  telefone?: string
  cpf?: string
  criadoEm: string
  totalOS?: number
}

interface ClienteForm {
  nome: string
  email: string
  telefone: string
  cpf: string
  senha?: string
}

const FORM_VAZIO: ClienteForm = { nome: '', email: '', telefone: '', cpf: '', senha: '' }

export function Clientes() {
  const qc = useQueryClient()
  const [busca, setBusca] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editando, setEditando] = useState<Cliente | null>(null)
  const [form, setForm] = useState<ClienteForm>(FORM_VAZIO)
  const [erro, setErro] = useState('')
  const [detalhe, setDetalhe] = useState<Cliente | null>(null)

  const { data: clientes = [], isLoading } = useQuery<Cliente[]>({
    queryKey: ['clientes'],
    queryFn: async () => (await api.get('/clientes')).data,
  })

  const { data: osCliente = [] } = useQuery({
    queryKey: ['os-cliente', detalhe?.id],
    queryFn: async () => (await api.get('/ordens-servico', { params: { clienteId: detalhe!.id } })).data,
    enabled: !!detalhe,
  })

  const criarMutation = useMutation({
    mutationFn: (d: ClienteForm) => api.post('/auth/register', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['clientes'] }); fecharModal() },
    onError: (e: any) => setErro(e.response?.data?.mensagem ?? 'Erro ao criar cliente'),
  })

  const editarMutation = useMutation({
    mutationFn: (d: ClienteForm) => api.put(`/clientes/${editando!.id}`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['clientes'] }); fecharModal() },
    onError: (e: any) => setErro(e.response?.data?.mensagem ?? 'Erro ao salvar'),
  })

  function fecharModal() { setShowModal(false); setEditando(null); setForm(FORM_VAZIO); setErro('') }
  function abrirCriar() { setForm(FORM_VAZIO); setEditando(null); setShowModal(true) }
  function abrirEditar(c: Cliente) {
    setEditando(c)
    setForm({ nome: c.nome, email: c.email, telefone: c.telefone ?? '', cpf: c.cpf ?? '', senha: '' })
    setShowModal(true)
  }

  function salvar() {
    setErro('')
    if (!form.nome.trim()) return setErro('Nome obrigatório')
    if (!form.email.trim()) return setErro('E-mail obrigatório')
    if (editando) editarMutation.mutate(form)
    else { if (!form.senha?.trim()) return setErro('Senha obrigatória'); criarMutation.mutate(form) }
  }

  const filtrados = clientes.filter(c =>
    c.nome.toLowerCase().includes(busca.toLowerCase()) ||
    c.email.toLowerCase().includes(busca.toLowerCase()) ||
    (c.cpf ?? '').includes(busca) ||
    (c.telefone ?? '').includes(busca)
  )

  const pending = criarMutation.isPending || editarMutation.isPending

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-texto">Clientes</h1>
          <p className="text-subtexto text-sm mt-0.5">{clientes.length} cadastrados</p>
        </div>
        <button className="btn-primary" onClick={abrirCriar}><Plus size={16}/> Novo cliente</button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtexto"/>
        <input className="input pl-9" placeholder="Buscar por nome, e-mail, CPF ou telefone..."
          value={busca} onChange={e => setBusca(e.target.value)}/>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i=><div key={i} className="card animate-pulse h-16"/>)}</div>
      ) : filtrados.length === 0 ? (
        <div className="card text-center py-12 text-subtexto">
          <User size={32} className="mx-auto mb-3 opacity-30"/>
          {busca ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado ainda.'}
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-borda">
                <th className="text-left text-xs font-semibold text-subtexto px-4 py-3">Cliente</th>
                <th className="text-left text-xs font-semibold text-subtexto px-4 py-3 hidden md:table-cell">Contato</th>
                <th className="text-left text-xs font-semibold text-subtexto px-4 py-3 hidden lg:table-cell">CPF</th>
                <th className="text-left text-xs font-semibold text-subtexto px-4 py-3 hidden lg:table-cell">Cadastro</th>
                <th className="px-4 py-3"/>
              </tr>
            </thead>
            <tbody>
              {filtrados.map(c => (
                <tr key={c.id} className="border-b border-borda/50 last:border-0 hover:bg-preto-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-vermelho/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-vermelho text-xs font-bold">{c.nome.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="text-texto font-medium text-sm">{c.nome}</p>
                        <p className="text-subtexto text-xs md:hidden">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-texto text-sm">{c.email}</p>
                    {c.telefone && <p className="text-subtexto text-xs">{c.telefone}</p>}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-subtexto text-sm">{c.cpf ?? '—'}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-subtexto text-xs">
                    {new Date(c.criadoEm).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => abrirEditar(c)} className="p-1.5 text-subtexto hover:text-texto rounded-lg hover:bg-preto-muted transition-all">
                        <Edit2 size={14}/>
                      </button>
                      <button onClick={() => setDetalhe(c)} className="p-1.5 text-subtexto hover:text-texto rounded-lg hover:bg-preto-muted transition-all">
                        <ChevronRight size={14}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal criar/editar */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={fecharModal}/>
          <div className="relative card w-full max-w-md z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-texto">{editando ? 'Editar cliente' : 'Novo cliente'}</h2>
              <button onClick={fecharModal} className="btn-ghost p-1.5"><X size={16}/></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="label">Nome completo *</label>
                <input className="input" value={form.nome} onChange={e=>setForm(p=>({...p,nome:e.target.value}))} placeholder="João da Silva"/>
              </div>
              <div>
                <label className="label">E-mail *</label>
                <input className="input" type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} placeholder="joao@email.com"/>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="label">Telefone</label>
                  <input className="input" value={form.telefone} onChange={e=>setForm(p=>({...p,telefone:e.target.value}))} placeholder="(11) 99999-9999"/>
                </div>
                <div className="flex-1">
                  <label className="label">CPF</label>
                  <input className="input" value={form.cpf} onChange={e=>setForm(p=>({...p,cpf:e.target.value}))} placeholder="000.000.000-00"/>
                </div>
              </div>
              {!editando && (
                <div>
                  <label className="label">Senha *</label>
                  <input className="input" type="password" value={form.senha} onChange={e=>setForm(p=>({...p,senha:e.target.value}))} placeholder="Senha de acesso"/>
                </div>
              )}
              {erro && <p className="text-vermelho text-sm">{erro}</p>}
              <div className="flex gap-2 pt-2">
                <button className="btn-primary flex-1" onClick={salvar} disabled={pending}>
                  {pending ? 'Salvando...' : (editando ? 'Salvar alterações' : 'Criar cliente')}
                </button>
                <button className="btn-ghost" onClick={fecharModal}>Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer detalhe */}
      {detalhe && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDetalhe(null)}/>
          <div className="relative card rounded-r-none w-full max-w-sm z-10 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-texto">Detalhe do cliente</h2>
              <button onClick={() => setDetalhe(null)} className="btn-ghost p-1.5"><X size={16}/></button>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-vermelho/20 flex items-center justify-center">
                <span className="text-vermelho text-lg font-bold">{detalhe.nome.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <p className="text-texto font-semibold">{detalhe.nome}</p>
                <p className="text-subtexto text-xs">Cliente desde {new Date(detalhe.criadoEm).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-subtexto">
                <Mail size={14}/><span>{detalhe.email}</span>
              </div>
              {detalhe.telefone && <div className="flex items-center gap-2 text-sm text-subtexto"><Phone size={14}/><span>{detalhe.telefone}</span></div>}
              {detalhe.cpf && <div className="flex items-center gap-2 text-sm text-subtexto"><User size={14}/><span>{detalhe.cpf}</span></div>}
            </div>
            <div className="divider"/>
            <p className="section-title">Ordens de serviço</p>
            {osCliente.length === 0 ? (
              <p className="text-subtexto text-sm">Nenhuma OS encontrada.</p>
            ) : (
              <div className="space-y-2">
                {osCliente.map((os: any) => (
                  <div key={os.id} className="bg-preto-muted rounded-xl p-3">
                    <div className="flex items-start justify-between">
                      <p className="text-texto text-sm line-clamp-2 flex-1 mr-2">{os.queixaCliente}</p>
                      <span className={`badge flex-shrink-0 badge-${os.status?.toLowerCase() ?? 'gray'}`}>{os.status?.replace('_',' ')}</span>
                    </div>
                    <p className="text-subtexto text-xs mt-1">{new Date(os.criadaEm).toLocaleDateString('pt-BR')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
