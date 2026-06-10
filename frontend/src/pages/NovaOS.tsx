import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Plus, Bike } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { motoService } from '../services/moto'
import { ordemServicoService } from '../services/ordemServico'
import { useAuth } from '../context/AuthContext'
import type { Moto } from '../types'

export function NovaOS() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { auth } = useAuth()
  const clienteId = auth?.clienteId ?? ''

  const [motoId, setMotoId] = useState(params.get('motoId') || '')
  const [queixa, setQueixa] = useState('')
  const [erro, setErro] = useState('')

  const { data: motos = [] } = useQuery<Moto[]>({
    queryKey: ['motos', clienteId],
    queryFn: () => motoService.listarPorCliente(clienteId),
    enabled: !!clienteId,
  })

  const mutation = useMutation({
    mutationFn: () => ordemServicoService.criar({ clienteId, motoId, queixaCliente: queixa }),
    onSuccess: (os) => navigate(`/ordens-servico/${os.id}`),
    onError: (err: any) => setErro(err.response?.data?.mensagem || 'Erro ao criar OS'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    if (!motoId) { setErro('Selecione uma moto'); return }
    if (!queixa.trim()) { setErro('Descreva o problema'); return }
    mutation.mutate()
  }

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8">

        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2">
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-xl font-bold text-texto">Nova Ordem de Serviço</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label">Selecione a moto *</label>
            {motos.length === 0 ? (
              <div className="card text-center py-8">
                <Bike size={32} className="text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm mb-4">Você não tem motos cadastradas</p>
                <a href="/nova-moto" className="btn-secondary inline-flex">
                  <Plus size={16} />
                  Cadastrar moto
                </a>
              </div>
            ) : (
              <div className="grid gap-3">
                {motos.map(moto => (
                  <button key={moto.id} type="button" onClick={() => setMotoId(moto.id)}
                    className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all
                      ${motoId === moto.id ? 'border-dourado bg-dourado/10' : 'border-borda bg-preto-light hover:border-borda/60'}`}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center
                      ${motoId === moto.id ? 'bg-dourado/20' : 'bg-preto-muted'}`}>
                      <Bike size={20} className={motoId === moto.id ? 'text-dourado' : 'text-gray-500'} />
                    </div>
                    <div>
                      <div className="font-semibold text-texto">{moto.marca} {moto.modelo}</div>
                      <div className="text-gray-400 text-sm">
                        {moto.ano && `${moto.ano} · `}
                        {moto.placa && <span className="font-mono">{moto.placa}</span>}
                      </div>
                    </div>
                    {motoId === moto.id && (
                      <div className="ml-auto w-5 h-5 bg-dourado rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-preto rounded-full" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="label">Descreva o problema *</label>
            <textarea value={queixa} onChange={e => setQueixa(e.target.value)}
              className="input resize-none" rows={5}
              placeholder="Ex: Moto não está dando partida, barulho estranho no motor ao acelerar..." />
            <p className="text-gray-500 text-xs mt-1.5">{queixa.length}/500 caracteres</p>
          </div>

          {erro && (
            <div className="bg-red-900/20 border border-red-800 text-red-400 rounded-xl px-4 py-3 text-sm">
              {erro}
            </div>
          )}

          <button type="submit" disabled={mutation.isPending || !motoId || !queixa.trim()}
            className="btn-primary w-full justify-center text-base py-3">
            {mutation.isPending ? 'Abrindo OS...' : 'Abrir Ordem de Serviço'}
          </button>
        </form>
      </main>
    </div>
  )
}
