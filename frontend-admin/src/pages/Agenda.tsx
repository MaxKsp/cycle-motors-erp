import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Calendar, Filter } from 'lucide-react'
import { api } from '../services/api'

const STATUS_COR: Record<string, string> = {
  ABERTA:               'bg-blue-900/40 text-blue-300 border-blue-700/50',
  EM_ANALISE:           'bg-yellow-900/40 text-yellow-300 border-yellow-700/50',
  AGUARDANDO_APROVACAO: 'bg-orange-900/40 text-orange-300 border-orange-700/50',
  APROVADA:             'bg-green-900/40 text-green-300 border-green-700/50',
  EM_EXECUCAO:          'bg-purple-900/40 text-purple-300 border-purple-700/50',
  FINALIZADA:           'bg-teal-900/40 text-teal-300 border-teal-700/50',
  ENTREGUE:             'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
  CANCELADA:            'bg-red-900/40 text-red-300 border-red-700/50',
}

const STATUS_LABEL: Record<string, string> = {
  ABERTA: 'Aberta', EM_ANALISE: 'Análise', AGUARDANDO_APROVACAO: 'Aprovação',
  APROVADA: 'Aprovada', EM_EXECUCAO: 'Execução', FINALIZADA: 'Finalizada',
  ENTREGUE: 'Entregue', CANCELADA: 'Cancelada',
}

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
               'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

export function Agenda() {
  const hoje = new Date()
  const [ano, setAno]   = useState(hoje.getFullYear())
  const [mes, setMes]   = useState(hoje.getMonth() + 1)
  const [mecId, setMecId] = useState('')

  const dataInicio = `${ano}-${String(mes).padStart(2,'0')}-01`
  const ultimoDia  = new Date(ano, mes, 0).getDate()
  const dataFim    = `${ano}-${String(mes).padStart(2,'0')}-${String(ultimoDia).padStart(2,'0')}`

  const { data: ordens = [] } = useQuery<any[]>({
    queryKey: ['agenda', ano, mes, mecId],
    queryFn: () => {
      const p = new URLSearchParams({ dataInicio, dataFim })
      if (mecId) p.set('mecanicoId', mecId)
      return api.get('/api/dashboard/agenda?' + p).then(r => r.data)
    },
    refetchInterval: 60_000,
  })

  const { data: mecanicos = [] } = useQuery<any[]>({
    queryKey: ['mecanicos'],
    queryFn: () => api.get('/api/mecanicos').then(r => r.data),
  })

  // indexar por dia
  const porDia = useMemo(() => {
    const m = new Map<string, any[]>()
    ordens.forEach(os => {
      if (os.previsaoEntrega) {
        const k = os.previsaoEntrega.slice(0, 10)
        if (!m.has(k)) m.set(k, [])
        m.get(k)!.push(os)
      }
    })
    return m
  }, [ordens])

  // grade do calendário
  const primeiroDia = new Date(ano, mes - 1, 1).getDay()
  const dias: (number | null)[] = [...Array(primeiroDia).fill(null),
    ...Array.from({ length: ultimoDia }, (_, i) => i + 1)]
  while (dias.length % 7 !== 0) dias.push(null)

  const navMes = (delta: number) => {
    let nm = mes + delta, na = ano
    if (nm < 1) { nm = 12; na-- }
    if (nm > 12) { nm = 1; na++ }
    setMes(nm); setAno(na)
  }

  const ehHoje = (dia: number) =>
    dia === hoje.getDate() && mes === hoje.getMonth() + 1 && ano === hoje.getFullYear()

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-texto">Agenda</h1>
          <p className="text-subtexto text-sm mt-0.5">{ordens.length} OS com previsão neste mês</p>
        </div>
        <div className="flex items-center gap-3">
          <Filter size={15} className="text-subtexto" />
          <select className="input text-sm py-1.5 w-44" value={mecId} onChange={e => setMecId(e.target.value)}>
            <option value="">Todos os mecânicos</option>
            {mecanicos.map((m: any) => (
              <option key={m.id} value={m.id}>{m.nome}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {/* Header do calendário */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-borda">
          <button onClick={() => navMes(-1)} className="p-1.5 rounded-lg hover:bg-preto-muted text-subtexto hover:text-texto transition-colors">
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-vermelho" />
            <h2 className="font-semibold text-texto">{MESES[mes-1]} {ano}</h2>
          </div>
          <button onClick={() => navMes(1)} className="p-1.5 rounded-lg hover:bg-preto-muted text-subtexto hover:text-texto transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Dias da semana */}
        <div className="grid grid-cols-7 border-b border-borda">
          {DIAS_SEMANA.map(d => (
            <div key={d} className="text-center py-2 text-xs font-medium text-subtexto">{d}</div>
          ))}
        </div>

        {/* Grade */}
        <div className="grid grid-cols-7">
          {dias.map((dia, i) => {
            const key = dia ? `${ano}-${String(mes).padStart(2,'0')}-${String(dia).padStart(2,'0')}` : null
            const eventos = key ? (porDia.get(key) ?? []) : []
            return (
              <div key={i}
                className={`min-h-[100px] border-r border-b border-borda/50 p-1.5 last:border-r-0
                  ${!dia ? 'bg-preto-muted/20' : ''}
                  ${ehHoje(dia!) ? 'bg-vermelho/5' : ''}`}>
                {dia && (
                  <>
                    <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-medium mb-1
                      ${ehHoje(dia) ? 'bg-vermelho text-white' : 'text-subtexto'}`}>
                      {dia}
                    </span>
                    <div className="space-y-0.5">
                      {eventos.slice(0, 3).map((os: any) => (
                        <Link key={os.id} to={`/os/${os.id}`}
                          className={`block text-xs px-1.5 py-0.5 rounded border truncate leading-tight
                            ${STATUS_COR[os.status] ?? 'bg-preto-muted text-texto border-borda'}
                            hover:opacity-80 transition-opacity`}
                          title={`${os.queixaCliente} — ${os.mecanicoNome ?? 'Sem mecânico'}`}>
                          {STATUS_LABEL[os.status] ?? os.status}
                          {os.mecanicoNome && <span className="opacity-70"> · {os.mecanicoNome.split(' ')[0]}</span>}
                        </Link>
                      ))}
                      {eventos.length > 3 && (
                        <p className="text-xs text-subtexto pl-1">+{eventos.length - 3} mais</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(STATUS_LABEL).map(([k, v]) => (
          <span key={k} className={`text-xs px-2 py-1 rounded-lg border ${STATUS_COR[k]}`}>{v}</span>
        ))}
      </div>
    </div>
  )
}
