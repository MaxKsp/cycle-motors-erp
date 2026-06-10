import { useState, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { FileText, Printer, Search, Download, Users } from 'lucide-react'
import { api } from '../services/api'

const STATUS_LABEL: Record<string, string> = {
  ABERTA: 'Aberta', EM_ANALISE: 'Em Análise', AGUARDANDO_APROVACAO: 'Aguard. Aprovação',
  APROVADA: 'Aprovada', EM_EXECUCAO: 'Em Execução', FINALIZADA: 'Finalizada',
  ENTREGUE: 'Entregue', CANCELADA: 'Cancelada',
}

const fmt = (v: string | null) =>
  v ? new Date(v).toLocaleDateString('pt-BR') : '—'

const fmtMoeda = (v: any) =>
  Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function Relatorio() {
  const hoje  = new Date()
  const iniMes = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-01`
  const fimMes = hoje.toISOString().slice(0, 10)

  const [dataInicio, setDataInicio] = useState(iniMes)
  const [dataFim,    setDataFim]    = useState(fimMes)
  const [busca,      setBusca]      = useState('')
  const [enabled,    setEnabled]    = useState(false)
  const [tabRelatorio, setTabRelatorio] = useState<'os'|'produtividade'>('os')

  const { data: prodData = [] } = useQuery<{mecanico:string;totalOs:number;entregues:number;canceladas:number;receita:number;mediaHoras:number}[]>({
    queryKey: ['produtividade', dataInicio, dataFim],
    queryFn: () => api.get('/relatorios/produtividade', { params: { de: dataInicio, ate: dataFim } }).then(r => r.data),
  })
  const printRef = useRef<HTMLDivElement>(null)

  const { data: relData, isFetching } = useQuery<{ordens: any[], totalOs: number, totalEntregues: number, receitaTotal: number}>({
    queryKey: ['relatorio', dataInicio, dataFim],
    queryFn: () =>
      api.get(`/api/dashboard/relatorio/os?dataInicio=${dataInicio}&dataFim=${dataFim}`)
         .then(r => r.data),
    enabled,
  })
  const ordens = relData?.ordens ?? []

  const filtradas = ordens.filter((o: any) =>
    !busca || [o.clienteNome, o.moto, o.mecanicoNome, o.status]
      .some((v: any) => v?.toLowerCase().includes(busca.toLowerCase()))
  )

  const totalReceita = filtradas.reduce((acc: number, o: any) => acc + Number(o.total || 0), 0)

  const handlePrint = () => window.print()

  const baixarCSV = (_tipo: 'os' | 'produtividade') => {
    const params = new URLSearchParams({ de: dataInicio, ate: dataFim })
    const url = _tipo === 'os'
      ? `/api/relatorios/os/csv?${params}`
      : `/api/relatorios/produtividade/csv?${params}`
    const a = document.createElement('a')
    a.href = url; a.download = _tipo === 'os' ? 'ordens.csv' : 'produtividade.csv'
    a.click()
  }

  return (
    <div className="p-6 space-y-6 print:p-0">
      <div className="print:hidden">
        <h1 className="text-2xl font-bold text-texto">Relatórios</h1>
        <p className="text-subtexto text-sm mt-0.5">Gere e imprima relatórios por período</p>
        <div className="flex gap-1 mt-3 border-b border-borda">
          <button onClick={() => setTabRelatorio('os')}
            className={`px-4 py-2 text-sm font-medium ${tabRelatorio === 'os' ? 'text-texto border-b-2 border-vermelho' : 'text-subtexto'}`}>
            Ordens de Serviço
          </button>
          <button onClick={() => setTabRelatorio('produtividade')}
            className={`px-4 py-2 text-sm font-medium ${tabRelatorio === 'produtividade' ? 'text-texto border-b-2 border-vermelho' : 'text-subtexto'}`}>
            Produtividade
          </button>
        </div>
      </div>

      <div className="card flex flex-wrap gap-4 items-end print:hidden">
        <div>
          <label className="label">Data Início</label>
          <input type="date" className="input" value={dataInicio}
            onChange={e => { setDataInicio(e.target.value); setEnabled(false) }} />
        </div>
        <div>
          <label className="label">Data Fim</label>
          <input type="date" className="input" value={dataFim}
            onChange={e => { setDataFim(e.target.value); setEnabled(false) }} />
        </div>
        <button className="btn-primary" onClick={() => setEnabled(true)}>
          <Search size={16} /> Gerar Relatório
        </button>
        {ordens.length > 0 && (
          <button className="btn-secondary" onClick={handlePrint}>
            <Printer size={16} /> Imprimir / PDF
          </button>
        )}
        <button className="btn-ghost text-sm" onClick={() => baixarCSV(tabRelatorio)}>
          <Download size={15} /> CSV
        </button>
      </div>

      {ordens.length > 0 && (
        <div className="print:hidden">
          <input className="input w-full max-w-sm" placeholder="Filtrar por cliente, moto, mecânico..."
            value={busca} onChange={e => setBusca(e.target.value)} />
        </div>
      )}

      {tabRelatorio === 'produtividade' && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Users size={16} className="text-dourado"/>
            <p className="font-semibold text-texto">Produtividade por Mecânico</p>
            <span className="text-subtexto text-xs ml-auto">{dataInicio} → {dataFim}</span>
          </div>
          {prodData.length === 0 ? (
            <p className="text-subtexto text-sm text-center py-6">Nenhum dado no período.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-borda text-left">
                    <th className="pb-2 text-subtexto font-medium">Mecânico</th>
                    <th className="pb-2 text-subtexto font-medium text-center">OS Total</th>
                    <th className="pb-2 text-subtexto font-medium text-center">Entregues</th>
                    <th className="pb-2 text-subtexto font-medium text-center">Canceladas</th>
                    <th className="pb-2 text-subtexto font-medium text-right">Receita</th>
                    <th className="pb-2 text-subtexto font-medium text-right">Média (h)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borda">
                  {prodData.map((row, i) => (
                    <tr key={i}>
                      <td className="py-2.5 font-medium text-texto">{row.mecanico}</td>
                      <td className="py-2.5 text-center text-subtexto">{Number(row.totalOs)}</td>
                      <td className="py-2.5 text-center text-emerald-400">{Number(row.entregues)}</td>
                      <td className="py-2.5 text-center text-red-400">{Number(row.canceladas)}</td>
                      <td className="py-2.5 text-right font-semibold text-dourado">
                        {Number(row.receita).toLocaleString('pt-BR', {style:'currency',currency:'BRL'})}
                      </td>
                      <td className="py-2.5 text-right text-subtexto">
                        {row.mediaHoras != null ? row.mediaHoras + 'h' : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {isFetching && (
        <div className="card text-center py-12 text-subtexto">Carregando...</div>
      )}

      {!isFetching && enabled && (
        <div ref={printRef}>
          <div className="hidden print:block mb-6">
            <h1 className="text-2xl font-bold">🏍️ Cycle Motors — Relatório de Ordens de Serviço</h1>
            <p className="text-sm text-gray-500 mt-1">
              Período: {fmt(dataInicio)} a {fmt(dataFim)} · Gerado em: {fmt(new Date().toISOString())}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6 print:flex print:gap-6">
            <div className="card text-center print:border print:p-3">
              <p className="text-2xl font-bold text-texto print:text-black">{filtradas.length}</p>
              <p className="text-subtexto text-xs print:text-gray-500">Total de OS</p>
            </div>
            <div className="card text-center print:border print:p-3">
              <p className="text-2xl font-bold text-green-400 print:text-black">
                {filtradas.filter((o: any) => o.status === 'ENTREGUE').length}
              </p>
              <p className="text-subtexto text-xs print:text-gray-500">Entregues</p>
            </div>
            <div className="card text-center print:border print:p-3">
              <p className="text-xl font-bold text-dourado print:text-black">{fmtMoeda(totalReceita)}</p>
              <p className="text-subtexto text-xs print:text-gray-500">Receita do Período</p>
            </div>
          </div>

          {filtradas.length === 0 ? (
            <div className="card text-center py-12">
              <FileText size={36} className="text-subtexto mx-auto mb-3" />
              <p className="text-subtexto">Nenhuma OS encontrada para o período</p>
            </div>
          ) : (
            <div className="card p-0 overflow-hidden print:shadow-none print:border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-borda bg-preto-muted/50 print:bg-gray-100">
                    <th className="text-left px-4 py-3 text-subtexto font-medium print:text-black">OS</th>
                    <th className="text-left px-4 py-3 text-subtexto font-medium print:text-black">Cliente</th>
                    <th className="text-left px-4 py-3 text-subtexto font-medium print:text-black">Moto</th>
                    <th className="text-left px-4 py-3 text-subtexto font-medium print:text-black">Mecânico</th>
                    <th className="text-left px-4 py-3 text-subtexto font-medium print:text-black">Status</th>
                    <th className="text-left px-4 py-3 text-subtexto font-medium print:text-black">Abertura</th>
                    <th className="text-right px-4 py-3 text-subtexto font-medium print:text-black">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filtradas.map((os: any, i: number) => (
                    <tr key={os.id}
                      className={`border-b border-borda/50 print:border-gray-200
                        ${i % 2 === 0 ? '' : 'bg-preto-muted/20 print:bg-gray-50'}`}>
                      <td className="px-4 py-3 font-mono text-xs text-subtexto print:text-gray-500">
                        #{os.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-texto font-medium print:text-black">{os.clienteNome}</p>
                        {os.clienteTelefone && (
                          <p className="text-subtexto text-xs print:text-gray-500">{os.clienteTelefone}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-texto print:text-black">{os.marca} {os.modelo}</p>
                        <p className="text-subtexto text-xs print:text-gray-500">
                          {os.ano ?? ''}{os.placa ? ` · ${os.placa}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-texto print:text-black">
                        {os.mecanicoNome ?? <span className="text-subtexto">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium text-subtexto print:text-gray-700">
                          {STATUS_LABEL[os.status] ?? os.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-subtexto text-xs print:text-gray-500">
                        {fmt(os.criadaEm)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-dourado print:text-black">
                        {fmtMoeda(os.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-borda bg-preto-muted/50 print:bg-gray-100">
                    <td colSpan={6} className="px-4 py-3 text-right font-semibold text-texto print:text-black">
                      Total do período
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-dourado print:text-black">
                      {fmtMoeda(totalReceita)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media print {
          body { background: white !important; color: black !important; }
          .print\\:hidden { display: none !important; }
          nav, aside, header { display: none !important; }
        }
      `}</style>
    </div>
  )
}
