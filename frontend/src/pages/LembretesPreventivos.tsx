import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Bell, BellOff, Plus, Wrench, Calendar, Gauge, Trash2 } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { api } from '../services/api'

interface Lembrete {
  id: string; motoId: string; tipoServico: string; descricao?: string
  intervaloKm?: number; intervaloDias?: number
  ultimoKm?: number; ultimaData?: string
  proximoKm?: number; proximaData?: string
  notificado: boolean
}

export function LembretesPreventivos() {
  const { motoId } = useParams<{ motoId: string }>()
  const navigate   = useNavigate()
  const qc         = useQueryClient()

  const [showForm, setShowForm]       = useState(false)
  const [form, setForm] = useState({ tipoServico: '', descricao: '', intervaloKm: '', intervaloDias: '', ultimoKm: '', ultimaData: '' })

  const { data: lembretes = [], isLoading } = useQuery<Lembrete[]>({
    queryKey: ['lembretes', motoId],
    queryFn: () => api.get(`/lembretes/moto/${motoId}`).then(r => r.data),
    enabled: !!motoId,
  })

  const criarMutation = useMutation({
    mutationFn: () => api.post('/lembretes', {
      motoId,
      tipoServico: form.tipoServico,
      descricao:   form.descricao || undefined,
      intervaloKm:   form.intervaloKm   ? parseInt(form.intervaloKm)   : undefined,
      intervaloDias: form.intervaloDias ? parseInt(form.intervaloDias) : undefined,
      ultimoKm:      form.ultimoKm      ? parseInt(form.ultimoKm)      : undefined,
      ultimaData:    form.ultimaData    || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lembretes', motoId] })
      setShowForm(false)
      setForm({ tipoServico: '', descricao: '', intervaloKm: '', intervaloDias: '', ultimoKm: '', ultimaData: '' })
    },
  })

  const deletarMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/lembretes/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lembretes', motoId] }),
  })

  const isVencendo = (l: Lembrete) => {
    if (l.proximaData) {
      const diff = (new Date(l.proximaData).getTime() - Date.now()) / 86400000
      return diff <= 7
    }
    return false
  }

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2"><ArrowLeft size={18}/></button>
          <div>
            <h1 className="text-xl font-bold text-texto">Lembretes Preventivos</h1>
            <p className="text-subtexto text-xs mt-0.5">Acompanhe as próximas manutenções</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary ml-auto">
            <Plus size={16}/> Novo
          </button>
        </div>

        {showForm && (
          <div className="card mb-5 space-y-3">
            <p className="section-title">Novo lembrete</p>
            <input className="input" placeholder="Tipo de serviço (ex: Troca de óleo)"
              value={form.tipoServico} onChange={e => setForm(p => ({...p, tipoServico: e.target.value}))} />
            <input className="input" placeholder="Descrição (opcional)"
              value={form.descricao} onChange={e => setForm(p => ({...p, descricao: e.target.value}))} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-subtexto text-xs mb-1 block">Intervalo em KM</label>
                <input className="input" type="number" placeholder="Ex: 3000"
                  value={form.intervaloKm} onChange={e => setForm(p => ({...p, intervaloKm: e.target.value}))} />
              </div>
              <div>
                <label className="text-subtexto text-xs mb-1 block">Intervalo em dias</label>
                <input className="input" type="number" placeholder="Ex: 180"
                  value={form.intervaloDias} onChange={e => setForm(p => ({...p, intervaloDias: e.target.value}))} />
              </div>
              <div>
                <label className="text-subtexto text-xs mb-1 block">KM na última troca</label>
                <input className="input" type="number" placeholder="KM atual"
                  value={form.ultimoKm} onChange={e => setForm(p => ({...p, ultimoKm: e.target.value}))} />
              </div>
              <div>
                <label className="text-subtexto text-xs mb-1 block">Data da última troca</label>
                <input className="input" type="date"
                  value={form.ultimaData} onChange={e => setForm(p => ({...p, ultimaData: e.target.value}))} />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => criarMutation.mutate()} disabled={!form.tipoServico || criarMutation.isPending}
                className="btn-primary">{criarMutation.isPending ? 'Salvando...' : 'Salvar'}</button>
              <button onClick={() => setShowForm(false)} className="btn-ghost">Cancelar</button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card animate-pulse h-20"/>)}</div>
        ) : lembretes.length === 0 ? (
          <div className="card text-center py-14">
            <Bell size={40} className="text-subtexto mx-auto mb-4"/>
            <p className="text-texto font-semibold mb-1">Nenhum lembrete cadastrado</p>
            <p className="text-subtexto text-sm">Crie lembretes para não perder manutenções preventivas</p>
          </div>
        ) : (
          <div className="space-y-3">
            {lembretes.map(l => (
              <div key={l.id} className={`card ${isVencendo(l) ? 'border-orange-500/40 bg-orange-500/5' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                    ${isVencendo(l) ? 'bg-orange-500/20' : 'bg-preto-muted'}`}>
                    <Wrench size={18} className={isVencendo(l) ? 'text-orange-400' : 'text-subtexto'}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-texto">{l.tipoServico}</p>
                    {l.descricao && <p className="text-subtexto text-sm">{l.descricao}</p>}
                    <div className="flex flex-wrap gap-3 mt-2">
                      {l.proximaData && (
                        <span className={`flex items-center gap-1 text-xs font-medium
                          ${isVencendo(l) ? 'text-orange-400' : 'text-subtexto'}`}>
                          <Calendar size={12}/>
                          {new Date(l.proximaData + 'T00:00:00').toLocaleDateString('pt-BR')}
                        </span>
                      )}
                      {l.proximoKm && (
                        <span className="flex items-center gap-1 text-xs text-subtexto">
                          <Gauge size={12}/> {l.proximoKm.toLocaleString('pt-BR')} km
                        </span>
                      )}
                      {l.notificado && (
                        <span className="flex items-center gap-1 text-xs text-emerald-400">
                          <BellOff size={12}/> Notificado
                        </span>
                      )}
                    </div>
                  </div>
                  <button onClick={() => deletarMutation.mutate(l.id)}
                    className="p-2 text-subtexto hover:text-vermelho transition-colors">
                    <Trash2 size={16}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
