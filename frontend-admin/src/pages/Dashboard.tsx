import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, Legend } from 'recharts'
import { TrendingUp, ClipboardList, CheckCircle2, AlertTriangle, Activity } from 'lucide-react'
import { dashboardService } from '../services/dashboard'
import { api } from '../services/api'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-preto-light border border-borda rounded-xl px-3 py-2 text-sm shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-dourado font-bold">
        {Number(payload[0].value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
      </p>
    </div>
  )
}

export function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardService.buscar,
    refetchInterval: 60_000,
  })

  const { data: osPorDia = [] } = useQuery<any[]>({
    queryKey: ['os-por-dia'],
    queryFn: () => api.get('/api/dashboard/os-por-dia?dias=30').then(r => r.data),
    refetchInterval: 60_000,
  })

  if (isLoading || !data) {
    return (
      <div className="p-6 space-y-4">
        {[1,2,3].map(i => <div key={i} className="card animate-pulse h-32" />)}
      </div>
    )
  }

  const receitaData = (data.receitaMensal || []).map((r: any) => ({
    mes: MESES[r.mes - 1],
    valor: r.total,
  }))

  const maxReceita = Math.max(...receitaData.map((r: any) => r.valor), 1)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-texto">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-0.5">Visão geral em tempo real</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard icon={<ClipboardList size={20} />} label="Total de OS" value={data.totais?.totalOs ?? 0} color="blue" />
        <KpiCard icon={<TrendingUp size={20} />} label="OS Ativas" value={data.totais?.osAtivas ?? 0} color="amber" />
        <KpiCard icon={<CheckCircle2 size={20} />} label="Entregues" value={data.totais?.osEntregues ?? 0} color="green" />
        <KpiCard
          icon={<TrendingUp size={20} />}
          label="Receita Total"
          value={Number(data.totais?.receitaTotal ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          color="gold"
          isCurrency
        />
      </div>

      {/* OS por Status */}
      <div className="card">
        <h3 className="text-texto font-semibold mb-4">OS por Status</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(data.osPorStatus || {}).map(([status, count]) => (
            <div key={status} className="flex items-center gap-2 bg-preto-muted rounded-xl px-3 py-2">
              <span className="text-gray-400 text-xs">{STATUS_LABEL[status] || status}</span>
              <span className="text-texto font-bold text-sm">{count as number}</span>
            </div>
          ))}
        </div>
      </div>

      {/* OS por Dia */}
      {osPorDia.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-vermelho" />
            <h3 className="text-texto font-semibold">OS Abertas por Dia (últimos 30 dias)</h3>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={osPorDia.map((d: any) => ({
                dia: d.dia?.slice(5) ?? '',
                total: d.total,
                ativas: d.aberta + d.emAnalise + d.aguardando + d.aprovada + d.emExecucao,
                finalizadas: d.finalizada + d.entregue,
              }))} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="dia" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 10, fontSize: 12 }}
                         labelStyle={{ color: '#9ca3af' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
                <Line type="monotone" dataKey="total"      name="Total"      stroke="#dc2626" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ativas"     name="Em Aberto"  stroke="#f97316" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                <Line type="monotone" dataKey="finalizadas" name="Finalizadas" stroke="#22c55e" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Receita Mensal */}
      {receitaData.length > 0 && (
        <div className="card">
          <h3 className="text-texto font-semibold mb-4">Receita Mensal (6 meses)</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={receitaData} barSize={28}>
                <XAxis dataKey="mes" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} width={52} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200,151,42,0.08)' }} />
                <Bar dataKey="valor" radius={[6,6,0,0]}>
                  {receitaData.map((r: any, i: number) => (
                    <Cell key={i} fill={r.valor === maxReceita ? '#C8972A' : '#C8972A44'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {data.topServicos?.length > 0 && (
          <div className="card">
            <h3 className="text-texto font-semibold mb-4">Serviços Mais Realizados</h3>
            <div className="space-y-3">
              {data.topServicos.slice(0,5).map((s: any, i: number) => (
                <div key={i} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-gray-600 text-xs font-mono w-4 flex-shrink-0">{i+1}</span>
                    <span className="text-texto text-sm truncate">{s.descricao}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-dourado font-semibold text-sm">
                      {Number(s.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                    <span className="text-gray-500 text-xs block">{s.quantidade}×</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.topPecas?.length > 0 && (
          <div className="card">
            <h3 className="text-texto font-semibold mb-4">Peças Mais Utilizadas</h3>
            <div className="space-y-3">
              {data.topPecas.slice(0,5).map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-gray-600 text-xs font-mono w-4 flex-shrink-0">{i+1}</span>
                    <span className="text-texto text-sm truncate">{p.descricao}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-dourado font-semibold text-sm">
                      {Number(p.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                    <span className="text-gray-500 text-xs block">{p.quantidade}×</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {data.alertasEstoque?.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-amber-400" />
            <h3 className="text-texto font-semibold">Alertas de Estoque</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {data.alertasEstoque.map((p: any) => (
              <div key={p.id} className="bg-amber-900/15 border border-amber-800/50 rounded-xl px-3 py-2.5">
                <p className="text-amber-300 text-sm font-medium truncate">{p.nome}</p>
                <p className="text-gray-400 text-xs mt-0.5">
                  <span className="text-amber-400 font-mono">{p.estoqueAtual}</span> / mín {p.estoqueMinimo} {p.unidade || 'UN'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const STATUS_LABEL: Record<string, string> = {
  ABERTA: 'Abertas', EM_ANALISE: 'Em Análise', AGUARDANDO_APROVACAO: 'Aguard. Aprovação',
  APROVADA: 'Aprovadas', EM_EXECUCAO: 'Em Execução', FINALIZADA: 'Finalizadas',
  ENTREGUE: 'Entregues', CANCELADA: 'Canceladas',
}

function KpiCard({ icon, label, value, color, isCurrency }: {
  icon: React.ReactNode; label: string; value: any; color: 'blue'|'amber'|'green'|'gold'; isCurrency?: boolean
}) {
  const colors = {
    blue:  { bg: 'bg-blue-900/20',   border: 'border-blue-800/40',  icon: 'text-blue-400'  },
    amber: { bg: 'bg-amber-900/20',  border: 'border-amber-800/40', icon: 'text-amber-400' },
    green: { bg: 'bg-green-900/20',  border: 'border-green-800/40', icon: 'text-green-400' },
    gold:  { bg: 'bg-dourado/10',    border: 'border-dourado/30',   icon: 'text-dourado'   },
  }[color]

  return (
    <div className={`card ${colors.bg} border ${colors.border}`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${colors.bg} border ${colors.border}`}>
        <span className={colors.icon}>{icon}</span>
      </div>
      <p className="text-gray-400 text-xs mb-0.5">{label}</p>
      <p className={`font-bold ${isCurrency ? 'text-lg text-dourado' : 'text-2xl text-texto'}`}>{value}</p>
    </div>
  )
}
