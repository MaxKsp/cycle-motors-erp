import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Bike, Send, Info } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { motoService } from '../services/moto'
import { ordemServicoService } from '../services/ordemServico'
import { useAuth } from '../context/AuthContext'
import type { Moto } from '../types'

export function SolicitarPrevia() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { auth } = useAuth()
  const clienteId = auth?.clienteId ?? ''

  const [motoId, setMotoId]   = useState(params.get('motoId') || '')
  const [queixa, setQueixa]   = useState('')
  const [urgente, setUrgente] = useState(false)
  const [erro, setErro]       = useState('')

  const { data: motos = [] } = useQuery<Moto[]>({
    queryKey: ['motos', clienteId],
    queryFn: () => motoService.listarPorCliente(clienteId),
    enabled: !!clienteId,
  })

  const mutation = useMutation({
    mutationFn: () => ordemServicoService.criar({
      clienteId, motoId,
      queixaCliente: `${urgente ? '[URGENTE] ' : ''}${queixa}`,
    }),
    onSuccess: (os) => navigate(`/ordens-servico/${os.id}`),
    onError: (err: any) => setErro(err.response?.data?.mensagem || 'Erro ao enviar solicitação'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setErro('')
    if (!motoId)       { setErro('Selecione uma moto'); return }
    if (!queixa.trim()) { setErro('Descreva o problema'); return }
    mutation.mutate()
  }

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8">

        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2"><ArrowLeft size={18} /></button>
          <div>
            <h1 className="text-xl font-bold text-texto">Solicitar Prévia de Serviço</h1>
            <p className="text-subtexto text-xs mt-0.5">Nossa equipe avalia e retorna com prazo e estimativa de custo</p>
          </div>
        </div>

        {/* Info card */}
        <div className="bg-dourado/8 border border-dourado/25 rounded-2xl p-4 mb-6 flex gap-3">
          <Info size={18} className="text-dourado flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-dourado font-medium mb-1">Como funciona</p>
            <p className="text-subtexto">Descreva o problema da sua moto. Nosso mecânico analisa, registra o diagnóstico e te envia uma estimativa de valor e prazo para aprovação antes de iniciar qualquer serviço.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Seleção de moto */}
          <div className="card">
            <label className="section-title">Qual moto? *</label>
            {motos.length === 0 ? (
              <div className="text-center py-6">
                <Bike size={28} className="text-subtexto mx-auto mb-2" />
                <p className="text-subtexto text-sm mb-3">Nenhuma moto cadastrada</p>
                <a href="/nova-moto" className="btn-secondary inline-flex text-sm">Cadastrar moto</a>
              </div>
            ) : (
              <div className="grid gap-2 mt-2">
                {motos.map(moto => (
                  <button key={moto.id} type="button" onClick={() => setMotoId(moto.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all
                      ${motoId === moto.id ? 'border-vermelho bg-vermelho/8' : 'border-borda hover:border-borda/80 bg-preto-muted/30'}`}>
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0
                      ${motoId === moto.id ? 'bg-vermelho/20' : 'bg-preto-muted'}`}>
                      <Bike size={16} className={motoId === moto.id ? 'text-vermelho' : 'text-subtexto'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-texto text-sm font-medium">{moto.marca} {moto.modelo}</p>
                      <p className="text-subtexto text-xs">{moto.ano && `${moto.ano} · `}{moto.placa && moto.placa.toUpperCase()}</p>
                    </div>
                    {motoId === moto.id && (
                      <div className="w-4 h-4 rounded-full bg-vermelho flex items-center justify-center flex-shrink-0">
                        <div className="w-1.5 h-1.5 bg-white rounded-full" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Descrição */}
          <div className="card">
            <label className="section-title">Descreva o problema *</label>
            <textarea value={queixa} onChange={e => setQueixa(e.target.value)}
              className="input resize-none mt-2" rows={5}
              placeholder="Ex: Moto não está dando partida, barulho estranho no motor ao acelerar, freio traseiro falhando..." />
            <p className="text-subtexto text-xs mt-1.5 text-right">{queixa.length}/500</p>
          </div>

          {/* Urgência */}
          <div className="card">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-all
                ${urgente ? 'bg-vermelho border-vermelho' : 'border-borda'}`}
                onClick={() => setUrgente(p => !p)}>
                {urgente && <div className="w-2 h-2 bg-white rounded-sm" />}
              </div>
              <div>
                <p className="text-texto text-sm font-medium">Atendimento urgente</p>
                <p className="text-subtexto text-xs">Marque se precisar de prioridade no agendamento</p>
              </div>
            </label>
          </div>

          {erro && (
            <div className="bg-vermelho/10 border border-vermelho/30 text-vermelho rounded-xl px-4 py-3 text-sm">{erro}</div>
          )}

          <button type="submit" disabled={mutation.isPending || !motoId || !queixa.trim()}
            className="btn-primary w-full justify-center text-base py-3">
            <Send size={17} />
            {mutation.isPending ? 'Enviando...' : 'Enviar solicitação'}
          </button>
        </form>
      </main>
    </div>
  )
}
