import { useState, useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Tag, Gauge, Palette } from 'lucide-react'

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
}

async function fetchAnuncios(): Promise<Anuncio[]> {
  const r = await fetch('/api/anuncios')
  if (!r.ok) throw new Error('Erro')
  return r.json()
}

// Gradientes por marca para quando não há foto
const BRAND_GRADIENTS: Record<string, string> = {
  honda:    'from-red-900/40 to-red-700/20',
  yamaha:   'from-blue-900/40 to-blue-700/20',
  kawasaki: 'from-green-900/40 to-green-700/20',
  suzuki:   'from-orange-900/40 to-orange-700/20',
  bmw:      'from-blue-900/40 to-zinc-700/20',
  ducati:   'from-red-900/40 to-zinc-900/20',
  triumph:  'from-indigo-900/40 to-zinc-700/20',
  harley:   'from-amber-900/40 to-zinc-900/20',
}

function gradientForMarca(marca: string): string {
  const key = marca.toLowerCase()
  for (const [brand, grad] of Object.entries(BRAND_GRADIENTS)) {
    if (key.includes(brand)) return grad
  }
  return 'from-zinc-900/40 to-zinc-700/20'
}

export function AnunciosCarrossel() {
  const { data: anuncios = [], isLoading } = useQuery<Anuncio[]>({
    queryKey: ['anuncios'],
    queryFn: fetchAnuncios,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })

  const [idx, setIdx] = useState(0)
  const [animando, setAnimando] = useState(false)

  const total = anuncios.length

  const irPara = useCallback((novoIdx: number) => {
    if (animando || total === 0) return
    setAnimando(true)
    setTimeout(() => {
      setIdx(((novoIdx % total) + total) % total)
      setAnimando(false)
    }, 200)
  }, [animando, total])

  // Auto-slide a cada 5 segundos
  useEffect(() => {
    if (total <= 1) return
    const t = setInterval(() => irPara(idx + 1), 5000)
    return () => clearInterval(t)
  }, [idx, total, irPara])

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-preto-light border border-borda overflow-hidden animate-pulse">
        <div className="h-48 bg-preto-muted" />
        <div className="p-4 space-y-2">
          <div className="h-3 bg-preto-muted rounded w-2/3" />
          <div className="h-3 bg-preto-muted rounded w-1/2" />
          <div className="h-4 bg-preto-muted rounded w-1/3" />
        </div>
      </div>
    )
  }

  if (total === 0) {
    return (
      <div className="rounded-2xl bg-preto-light border border-borda p-6 text-center">
        <Tag size={28} className="text-subtexto mx-auto mb-2" />
        <p className="text-subtexto text-sm">Nenhuma moto à venda no momento.</p>
      </div>
    )
  }

  const a = anuncios[idx]
  const grad = gradientForMarca(a.marca)

  return (
    <div className="rounded-2xl bg-preto-light border border-borda overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-dourado flex items-center gap-1.5">
          <Tag size={12} /> MOTOS À VENDA
        </span>
        {total > 1 && (
          <span className="text-subtexto text-xs">{idx + 1}/{total}</span>
        )}
      </div>

      {/* Foto / Gradiente */}
      <div className={`relative h-44 bg-gradient-to-br ${grad} mx-3 rounded-xl overflow-hidden`}
           style={{ transition: 'opacity 0.2s', opacity: animando ? 0 : 1 }}>
        {a.fotoUrl ? (
          <img
            src={a.fotoUrl}
            alt={a.titulo}
            className="w-full h-full object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl font-black text-white/10 select-none tracking-tighter">
              {a.marca.slice(0, 3).toUpperCase()}
            </span>
          </div>
        )}

        {/* Setas de navegação */}
        {total > 1 && (
          <>
            <button
              onClick={() => irPara(idx - 1)}
              className="absolute left-2 top-1/2 -translate-y-1/2
                         w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm
                         flex items-center justify-center text-white
                         hover:bg-black/70 transition-all">
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => irPara(idx + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2
                         w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm
                         flex items-center justify-center text-white
                         hover:bg-black/70 transition-all">
              <ChevronRight size={14} />
            </button>
          </>
        )}

        {/* Badge consignado */}
        <div className="absolute top-2 right-2 bg-dourado text-black text-[10px] font-bold
                        px-2 py-0.5 rounded-full">
          CONSIGNADO
        </div>
      </div>

      {/* Info */}
      <div className="px-4 py-3" style={{ transition: 'opacity 0.2s', opacity: animando ? 0 : 1 }}>
        <p className="text-texto font-bold text-sm leading-tight">
          {a.marca} {a.modelo}
        </p>
        <p className="text-subtexto text-xs mt-0.5">
          {a.anoFabricacao}{a.anoModelo && a.anoModelo !== a.anoFabricacao ? `/${a.anoModelo}` : ''}
        </p>

        {/* Detalhes */}
        <div className="flex items-center gap-3 mt-2">
          {a.km !== undefined && a.km !== null && (
            <span className="flex items-center gap-1 text-subtexto text-xs">
              <Gauge size={11} /> {a.km.toLocaleString('pt-BR')} km
            </span>
          )}
          {a.cor && (
            <span className="flex items-center gap-1 text-subtexto text-xs">
              <Palette size={11} /> {a.cor}
            </span>
          )}
        </div>

        {a.descricao && (
          <p className="text-subtexto text-xs mt-1.5 line-clamp-2 leading-snug">{a.descricao}</p>
        )}

        {/* Preço */}
        <p className="text-dourado font-bold text-base mt-2">
          {Number(a.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>

        {/* Fale conosco */}
        <a
          href={`https://wa.me/55?text=Olá! Tenho interesse na ${a.marca} ${a.modelo} ${a.anoFabricacao}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-xl
                     bg-green-700/20 hover:bg-green-700/30 border border-green-700/30
                     text-green-400 text-xs font-semibold transition-all">
          💬 Tenho interesse
        </a>
      </div>

      {/* Dots */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-1.5 pb-3">
          {anuncios.map((_, i) => (
            <button
              key={i}
              onClick={() => irPara(i)}
              className={`rounded-full transition-all ${i === idx
                ? 'w-4 h-1.5 bg-dourado'
                : 'w-1.5 h-1.5 bg-borda hover:bg-subtexto'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
