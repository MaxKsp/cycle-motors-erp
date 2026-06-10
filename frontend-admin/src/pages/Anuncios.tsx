import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X, Tag } from 'lucide-react'
import { api } from '../services/api'

interface Anuncio {
  id: string
  titulo: string
  descricao?: string
  marca: string
  modelo: string
  anoFabricacao: number
  anoModelo?: number
  preco: number
  km?: number
  cor?: string
  fotoUrl?: string
  ativo: boolean
}

const EMPTY: Omit<Anuncio, 'id' | 'ativo'> = {
  titulo: '', descricao: '', marca: '', modelo: '',
  anoFabricacao: new Date().getFullYear(),
  anoModelo: new Date().getFullYear(),
  preco: 0, km: undefined, cor: '', fotoUrl: '',
}

async function listar(): Promise<Anuncio[]> {
  return (await api.get('/anuncios/todos')).data
}

export function Anuncios() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editando, setEditando] = useState<Anuncio | null>(null)
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY })

  const { data: anuncios = [], isLoading } = useQuery<Anuncio[]>({
    queryKey: ['anuncios-admin'],
    queryFn: listar,
  })

  const salvar = useMutation({
    mutationFn: async (data: typeof EMPTY & { id?: string }) => {
      if (data.id) return (await api.put(`/anuncios/${data.id}`, data)).data
      return (await api.post('/anuncios', data)).data
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['anuncios-admin'] }); fecharForm() },
  })

  const deletar = useMutation({
    mutationFn: (id: string) => api.delete(`/anuncios/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['anuncios-admin'] }),
  })

  const toggleAtivo = useMutation({
    mutationFn: ({ id, ativo }: { id: string; ativo: boolean }) =>
      api.put(`/anuncios/${id}`, { ativo: !ativo }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['anuncios-admin'] }),
  })

  function abrirCriar() {
    setEditando(null)
    setForm({ ...EMPTY })
    setShowForm(true)
  }

  function abrirEditar(a: Anuncio) {
    setEditando(a)
    setForm({
      titulo: a.titulo ?? '', descricao: a.descricao ?? '',
      marca: a.marca, modelo: a.modelo,
      anoFabricacao: a.anoFabricacao, anoModelo: a.anoModelo,
      preco: a.preco, km: a.km, cor: a.cor ?? '', fotoUrl: a.fotoUrl ?? '',
    })
    setShowForm(true)
  }

  function fecharForm() { setShowForm(false); setEditando(null) }

  function set(k: keyof typeof EMPTY, v: unknown) {
    setForm(f => ({ ...f, [k]: v }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    salvar.mutate({ ...form, id: editando?.id })
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-texto flex items-center gap-2">
            <Tag size={22} className="text-dourado" /> Anúncios Consignados
          </h1>
          <p className="text-subtexto text-sm mt-0.5">Motos à venda exibidas no portal do cliente</p>
        </div>
        <button onClick={abrirCriar} className="btn-primary">
          <Plus size={16} /> Novo Anúncio
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="card animate-pulse h-20" />)}
        </div>
      ) : anuncios.length === 0 ? (
        <div className="card text-center py-16">
          <Tag size={36} className="text-subtexto mx-auto mb-3" />
          <p className="text-texto font-semibold mb-1">Nenhum anúncio cadastrado</p>
          <p className="text-subtexto text-sm mb-5">Cadastre motos consignadas para exibir no portal do cliente</p>
          <button onClick={abrirCriar} className="btn-primary inline-flex"><Plus size={16}/> Criar anúncio</button>
        </div>
      ) : (
        <div className="grid gap-3">
          {anuncios.map(a => (
            <div key={a.id}
              className={`card flex items-center gap-4 transition-all ${!a.ativo ? 'opacity-50' : ''}`}>

              {/* Foto ou gradiente */}
              <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-preto-muted flex items-center justify-center">
                {a.fotoUrl ? (
                  <img src={a.fotoUrl} alt={a.titulo} className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
                ) : (
                  <span className="text-subtexto text-xs font-bold">{a.marca.slice(0,3).toUpperCase()}</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-texto font-semibold text-sm">{a.marca} {a.modelo}</p>
                <p className="text-subtexto text-xs">
                  {a.anoFabricacao}{a.anoModelo && a.anoModelo !== a.anoFabricacao ? `/${a.anoModelo}` : ''}
                  {a.km !== undefined ? ` · ${a.km.toLocaleString('pt-BR')} km` : ''}
                  {a.cor ? ` · ${a.cor}` : ''}
                </p>
                {a.descricao && (
                  <p className="text-subtexto text-xs mt-0.5 truncate">{a.descricao}</p>
                )}
              </div>

              <div className="text-right flex-shrink-0 min-w-24">
                <p className="text-dourado font-bold text-sm">
                  {Number(a.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
                <span className={`text-xs ${a.ativo ? 'text-emerald-400' : 'text-subtexto'}`}>
                  {a.ativo ? 'Publicado' : 'Oculto'}
                </span>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => toggleAtivo.mutate({ id: a.id, ativo: a.ativo })}
                  className="p-2 rounded-lg text-subtexto hover:text-texto hover:bg-preto-muted transition-all"
                  title={a.ativo ? 'Ocultar' : 'Publicar'}>
                  {a.ativo ? <ToggleRight size={18} className="text-emerald-400" /> : <ToggleLeft size={18} />}
                </button>
                <button onClick={() => abrirEditar(a)}
                  className="p-2 rounded-lg text-subtexto hover:text-texto hover:bg-preto-muted transition-all">
                  <Pencil size={15} />
                </button>
                <button onClick={() => { if (confirm('Excluir este anúncio?')) deletar.mutate(a.id) }}
                  className="p-2 rounded-lg text-subtexto hover:text-vermelho hover:bg-vermelho/10 transition-all">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de formulário */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-preto-light border border-borda rounded-2xl w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-borda">
              <h2 className="font-bold text-texto">{editando ? 'Editar Anúncio' : 'Novo Anúncio'}</h2>
              <button onClick={fecharForm} className="p-1.5 rounded-lg text-subtexto hover:text-texto hover:bg-preto-muted transition-all">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submit} className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Marca *</label>
                  <input className="input" required value={form.marca}
                    onChange={e => set('marca', e.target.value)} placeholder="Honda, Yamaha..." />
                </div>
                <div>
                  <label className="label">Modelo *</label>
                  <input className="input" required value={form.modelo}
                    onChange={e => set('modelo', e.target.value)} placeholder="CB 500, MT-07..." />
                </div>
              </div>

              <div>
                <label className="label">Título (opcional)</label>
                <input className="input" value={form.titulo}
                  onChange={e => set('titulo', e.target.value)} placeholder="Deixe vazio para gerar automaticamente" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Ano Fabricação *</label>
                  <input className="input" type="number" required min={1950} max={new Date().getFullYear()+1}
                    value={form.anoFabricacao} onChange={e => set('anoFabricacao', Number(e.target.value))} />
                </div>
                <div>
                  <label className="label">Ano Modelo</label>
                  <input className="input" type="number" min={1950} max={new Date().getFullYear()+2}
                    value={form.anoModelo ?? ''} onChange={e => set('anoModelo', e.target.value ? Number(e.target.value) : undefined)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Preço (R$) *</label>
                  <input className="input" type="number" required min={0} step={0.01}
                    value={form.preco} onChange={e => set('preco', Number(e.target.value))} />
                </div>
                <div>
                  <label className="label">KM</label>
                  <input className="input" type="number" min={0}
                    value={form.km ?? ''} onChange={e => set('km', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Ex: 15000" />
                </div>
              </div>

              <div>
                <label className="label">Cor</label>
                <input className="input" value={form.cor ?? ''} onChange={e => set('cor', e.target.value)}
                  placeholder="Vermelho, Preto..." />
              </div>

              <div>
                <label className="label">URL da Foto</label>
                <input className="input" value={form.fotoUrl ?? ''} onChange={e => set('fotoUrl', e.target.value)}
                  placeholder="https://... ou deixe em branco" />
                {form.fotoUrl && (
                  <img src={form.fotoUrl} alt="preview" className="mt-2 h-20 w-full object-cover rounded-xl"
                    onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
                )}
              </div>

              <div>
                <label className="label">Descrição</label>
                <textarea className="input resize-none" rows={3} value={form.descricao ?? ''}
                  onChange={e => set('descricao', e.target.value)}
                  placeholder="Único dono, revisada, sem multas..." />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={fecharForm} className="btn-ghost flex-1">Cancelar</button>
                <button type="submit" disabled={salvar.isPending} className="btn-primary flex-1">
                  {salvar.isPending ? 'Salvando...' : (editando ? 'Salvar' : 'Criar Anúncio')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
