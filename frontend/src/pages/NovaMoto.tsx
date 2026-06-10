import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, Keyboard, List, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Header } from '../components/layout/Header'
import { motoService } from '../services/moto'
import { useAuth } from '../context/AuthContext'

const FIPE = '/api/fipe'

interface FipeMarca  { codigo: string; nome: string }
interface FipeModelo { codigo: string; nome: string }
interface FipeAno    { codigo: string; nome: string }
interface FipeDetalhe {
  Marca: string; Modelo: string; AnoModelo: number
  Combustivel: string; SiglaCombustivel: string
  Valor: string; CodigoFipe: string
}

async function fetchJson<T>(url: string): Promise<T> {
  const r = await fetch(url)
  if (!r.ok) throw new Error('FIPE ' + r.status)
  return r.json()
}

const ANO_ATUAL = new Date().getFullYear()

/** Extrai ano real do campo "nome" da FIPE (ex: "2022 Gasolina" → 2022).
 *  Códigos especiais (32000 = "0 km", valores fora de 1950-ANO_ATUAL+2) → null */
function extrairAno(nome: string): number | null {
  const raw = parseInt(nome.split(' ')[0], 10)
  if (isNaN(raw)) return null
  if (raw >= 1950 && raw <= ANO_ATUAL + 2) return raw
  if (raw >= 30000) return ANO_ATUAL + 1   // FIPE "0 km"
  return null                               // código desconhecido
}

/** Formata o nome do ano para exibição no dropdown */
function labelAno(a: FipeAno): string {
  const ano = extrairAno(a.nome)
  if (!ano) {
    // tenta extrair tipo de combustível para label útil
    const partes = a.nome.split(' ')
    const comb = partes.slice(1).join(' ')
    return `${ANO_ATUAL + 1}${comb ? ' ' + comb : ''} (0 km)`
  }
  return a.nome
}

export function NovaMoto() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { auth } = useAuth()
  const clienteId = auth?.clienteId ?? ''

  const [modo, setModo] = useState<'fipe' | 'manual'>('fipe')

  const [marcaSel,  setMarcaSel]  = useState('')
  const [modeloSel, setModeloSel] = useState('')
  const [anoSel,    setAnoSel]    = useState('')

  const [marcaManual,  setMarcaManual]  = useState('')
  const [modeloManual, setModeloManual] = useState('')

  const [anoFab,  setAnoFab]  = useState('')
  const [anoMod,  setAnoMod]  = useState('')
  const [placa,   setPlaca]   = useState('')
  const [cor,     setCor]     = useState('')
  const [kmAtual, setKmAtual] = useState('')
  const [chassi,  setChassi]  = useState('')
  const [erro,    setErro]    = useState('')

  // ───── Queries FIPE ──────────────────────────────────────────────────────────
  const { data: marcas = [], isLoading: loadMarcas, isError: errMarcas } =
    useQuery<FipeMarca[]>({
      queryKey: ['fipe-marcas'],
      queryFn: () => fetchJson(FIPE + '/marcas'),
      staleTime: Infinity,
      retry: 2,
      retryDelay: 1500,
    })

  const { data: modelosData, isLoading: loadModelos, isError: errModelos } =
    useQuery<{ modelos: FipeModelo[] }>({
      queryKey: ['fipe-modelos', marcaSel],
      queryFn: () => fetchJson(FIPE + '/marcas/' + marcaSel + '/modelos'),
      enabled: !!marcaSel,
      staleTime: 10 * 60 * 1000,
      retry: 2,
    })
  const modelos = modelosData?.modelos ?? []

  const { data: anos = [], isLoading: loadAnos, isError: errAnos } =
    useQuery<FipeAno[]>({
      queryKey: ['fipe-anos', marcaSel, modeloSel],
      queryFn: () => fetchJson(FIPE + '/marcas/' + marcaSel + '/modelos/' + modeloSel + '/anos'),
      enabled: !!marcaSel && !!modeloSel,
      staleTime: 10 * 60 * 1000,
      retry: 2,
    })

  // Busca detalhes completos após selecionar ano → auto-preenche anoFab/anoMod
  const { data: detalhe, isFetching: loadDetalhe } =
    useQuery<FipeDetalhe>({
      queryKey: ['fipe-detalhe', marcaSel, modeloSel, anoSel],
      queryFn: () => fetchJson(
        FIPE + '/marcas/' + marcaSel + '/modelos/' + modeloSel + '/anos/' + anoSel + '/detalhe'
      ),
      enabled: !!marcaSel && !!modeloSel && !!anoSel,
      staleTime: Infinity,
      retry: 1,
    })

  // Quando chegar o detalhe da FIPE, preenche os anos com o valor definitivo
  useEffect(() => {
    if (!detalhe) return
    const ano = detalhe.AnoModelo
    if (ano && ano >= 1950 && ano <= ANO_ATUAL + 2) {
      setAnoMod(String(ano))
      setAnoFab(String(ano))
    }
  }, [detalhe])

  // ───── Handlers ──────────────────────────────────────────────────────────────
  function handleMarcaChange(cod: string) {
    setMarcaSel(cod)
    setModeloSel('')
    setAnoSel('')
    setAnoFab('')
    setAnoMod('')
  }

  function handleModeloChange(cod: string) {
    setModeloSel(cod)
    setAnoSel('')
    setAnoFab('')
    setAnoMod('')
  }

  function handleAnoChange(cod: string) {
    setAnoSel(cod)
    if (!cod) { setAnoFab(''); setAnoMod(''); return }

    // Pre-fill imediato com o que conseguimos do nome (o detalhe confirma depois)
    const item = anos.find(a => a.codigo === cod)
    if (item) {
      const ano = extrairAno(item.nome) ?? (ANO_ATUAL + 1)
      setAnoFab(String(ano))
      setAnoMod(String(ano))
    }
  }

  function toggleModo() {
    setModo(m => m === 'fipe' ? 'manual' : 'fipe')
    setMarcaSel(''); setModeloSel(''); setAnoSel('')
    setMarcaManual(''); setModeloManual('')
    setAnoFab(''); setAnoMod('')
    setErro('')
  }

  const marcaFinal  = modo === 'fipe'
    ? (detalhe?.Marca ?? marcas.find(m => m.codigo === marcaSel)?.nome ?? '')
    : marcaManual
  const modeloFinal = modo === 'fipe'
    ? (detalhe?.Modelo ?? modelos.find(m => m.codigo === modeloSel)?.nome ?? '')
    : modeloManual

  // ───── Submissão ─────────────────────────────────────────────────────────────
  const mutation = useMutation({
    mutationFn: () => motoService.criar({
      clienteId,
      marca:     marcaFinal,
      modelo:    modeloFinal,
      ano:       anoFab  ? parseInt(anoFab, 10)  : undefined,
      anoModelo: anoMod  ? parseInt(anoMod, 10)  : undefined,
      placa:     placa   || undefined,
      chassi:    chassi  || undefined,
      cor:       cor     || undefined,
      kmAtual:   kmAtual ? parseInt(kmAtual, 10) : undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['motos'] })
      navigate('/minhas-motos')
    },
    onError: (err: any) =>
      setErro(err.response?.data?.mensagem || 'Erro ao cadastrar moto'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setErro('')
    if (!marcaFinal.trim())  { setErro('Informe a marca da moto');  return }
    if (!modeloFinal.trim()) { setErro('Informe o modelo da moto'); return }
    mutation.mutate()
  }

  const fipeIndisponivel = errMarcas && modo === 'fipe'
  const fipePronto = !!marcaFinal && !!modeloFinal && (!!anoFab || !!anoMod)

  return (
    <div className="min-h-screen bg-preto">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8">

        {/* Cabeçalho */}
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2">
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-texto">Cadastrar Moto</h1>
            <p className="text-xs text-subtexto mt-0.5">
              {modo === 'fipe' ? 'Dados preenchidos pela Tabela FIPE' : 'Preenchimento manual'}
            </p>
          </div>
          <button type="button" onClick={toggleModo}
            className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border border-borda
                       text-subtexto hover:text-texto hover:border-dourado transition-all">
            {modo === 'fipe'
              ? <><Keyboard size={13}/> Digitar manualmente</>
              : <><List size={13}/> Usar tabela FIPE</>}
          </button>
        </div>

        {fipeIndisponivel && (
          <div className="mb-4 bg-amber-900/20 border border-amber-700/40 text-amber-300 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
            <AlertTriangle size={15}/>
            Tabela FIPE indisponível no momento. Use o modo manual ou tente novamente.
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-5">

          {/* MARCA */}
          <div>
            <label className="label">Marca *</label>
            {modo === 'fipe' ? (
              <div className="relative">
                <select className="input pr-8" value={marcaSel} disabled={loadMarcas || fipeIndisponivel}
                  onChange={e => handleMarcaChange(e.target.value)}>
                  <option value="">{loadMarcas ? 'Carregando marcas...' : 'Selecione a marca...'}</option>
                  {marcas.map(m => <option key={m.codigo} value={m.codigo}>{m.nome}</option>)}
                </select>
                {loadMarcas && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-subtexto"/>}
              </div>
            ) : (
              <input className="input" placeholder="Ex.: Honda, Yamaha, BMW..."
                value={marcaManual} onChange={e => setMarcaManual(e.target.value)}/>
            )}
          </div>

          {/* MODELO */}
          <div>
            <label className="label">Modelo *</label>
            {modo === 'fipe' ? (
              <div className="relative">
                <select className="input pr-8" value={modeloSel}
                  disabled={!marcaSel || loadModelos}
                  onChange={e => handleModeloChange(e.target.value)}>
                  <option value="">
                    {!marcaSel       ? 'Selecione a marca primeiro'
                      : loadModelos  ? 'Carregando modelos...'
                      : errModelos   ? 'Erro ao carregar — tente manual'
                      : modelos.length === 0 ? 'Nenhum modelo encontrado'
                      : 'Selecione o modelo...'}
                  </option>
                  {modelos.map(m => <option key={m.codigo} value={m.codigo}>{m.nome}</option>)}
                </select>
                {loadModelos && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-subtexto"/>}
              </div>
            ) : (
              <input className="input" placeholder="Ex.: CB 500F, MT-07, R1250GS..."
                value={modeloManual} onChange={e => setModeloManual(e.target.value)}/>
            )}
          </div>

          {/* ANO (FIPE) */}
          {modo === 'fipe' && (
            <div>
              <label className="label">Ano / Combustível (Tabela FIPE)</label>
              <div className="relative">
                <select className="input pr-8" value={anoSel}
                  disabled={!modeloSel || loadAnos}
                  onChange={e => handleAnoChange(e.target.value)}>
                  <option value="">
                    {!modeloSel     ? 'Selecione o modelo primeiro'
                      : loadAnos   ? 'Carregando anos...'
                      : errAnos    ? 'Erro ao carregar anos'
                      : anos.length === 0 ? 'Nenhum ano encontrado'
                      : 'Selecione o ano...'}
                  </option>
                  {anos.map(a => <option key={a.codigo} value={a.codigo}>{labelAno(a)}</option>)}
                </select>
                {(loadAnos || loadDetalhe) && (
                  <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-subtexto"/>
                )}
              </div>
              {loadDetalhe && (
                <p className="text-xs text-subtexto mt-1 flex items-center gap-1">
                  <Loader2 size={11} className="animate-spin"/> Buscando detalhes na FIPE...
                </p>
              )}
            </div>
          )}

          {/* ANOS MANUAIS */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Ano de Fabricação</label>
              <input type="number" className="input" placeholder="Ex.: 2021"
                min={1950} max={ANO_ATUAL + 1}
                value={anoFab} onChange={e => setAnoFab(e.target.value)}/>
              <p className="text-xs text-subtexto mt-1">Ano em que foi fabricada</p>
            </div>
            <div>
              <label className="label">Ano do Modelo</label>
              <input type="number" className="input" placeholder="Ex.: 2022"
                min={1950} max={ANO_ATUAL + 2}
                value={anoMod} onChange={e => setAnoMod(e.target.value)}/>
              <p className="text-xs text-subtexto mt-1">Pode diferir do fabricação</p>
            </div>
          </div>

          <div className="divider"/>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="label">Placa</label>
              <input className="input" placeholder="ABC-1234 ou BRA2E19" maxLength={8}
                value={placa} onChange={e => setPlaca(e.target.value.toUpperCase())}/>
            </div>
            <div>
              <label className="label">Cor</label>
              <input className="input" list="cores-sugeridas" placeholder="Preta, Vermelha..."
                value={cor} onChange={e => setCor(e.target.value)}/>
              <datalist id="cores-sugeridas">
                {['Preta','Branca','Vermelha','Azul','Cinza','Prata','Verde',
                  'Laranja','Amarela','Marrom','Vinho','Dourada'].map(c =>
                  <option key={c} value={c}/>
                )}
              </datalist>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="label">Chassi / RENAVAM</label>
              <input className="input" placeholder="9BWZZZ..."
                value={chassi} onChange={e => setChassi(e.target.value)}/>
            </div>
            <div>
              <label className="label">Quilometragem atual</label>
              <input type="number" className="input" placeholder="15000" min={0}
                value={kmAtual} onChange={e => setKmAtual(e.target.value)}/>
            </div>
          </div>

          {/* Preview */}
          {fipePronto && (
            <div className="bg-dourado/10 border border-dourado/30 rounded-xl p-4 text-sm space-y-1">
              <div className="flex items-center gap-2 text-dourado font-semibold">
                <CheckCircle2 size={15}/>
                {marcaFinal} {modeloFinal}
              </div>
              <div className="text-subtexto text-xs space-y-0.5 ml-5">
                {anoFab && anoMod && anoFab !== anoMod
                  ? <p>Fab. {anoFab} · Modelo {anoMod}</p>
                  : (anoFab || anoMod) && <p>Ano {anoFab || anoMod}</p>}
                {detalhe?.Combustivel && <p>Combustível: {detalhe.Combustivel}</p>}
                {detalhe?.Valor && <p>Referência FIPE: {detalhe.Valor}</p>}
                {cor   && <p>Cor: {cor}</p>}
                {placa && <p>Placa: {placa}</p>}
              </div>
            </div>
          )}

          {erro && (
            <div className="bg-vermelho/10 border border-vermelho/30 text-vermelho rounded-xl px-4 py-3 text-sm">
              {erro}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-ghost flex-1 justify-center">
              Cancelar
            </button>
            <button type="submit"
              disabled={mutation.isPending || !marcaFinal.trim() || !modeloFinal.trim()}
              className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Salvando...' : 'Cadastrar Moto'}
            </button>
          </div>

        </form>
      </main>
    </div>
  )
}
