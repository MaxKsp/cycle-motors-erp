import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Camera, ZoomIn, X } from 'lucide-react'
import { api } from '../services/api'

interface Foto { id: string; nomeArquivo: string; url: string }

export function GaleriaFotosCliente({ osId }: { osId: string }) {
  const [ampliada, setAmpliada] = useState<Foto | null>(null)

  const { data: fotos = [] } = useQuery<Foto[]>({
    queryKey: ['fotos-os', osId],
    queryFn: () => api.get(`/ordens-servico/${osId}/fotos`).then(r => r.data),
  })

  if (fotos.length === 0) return null

  return (
    <div className="card">
      <p className="section-title flex items-center gap-2 mb-3"><Camera size={14}/> Fotos ({fotos.length})</p>
      <div className="grid grid-cols-3 gap-2">
        {fotos.map(f => (
          <div key={f.id} className="relative group aspect-square rounded-xl overflow-hidden bg-preto-muted border border-borda">
            <img src={f.url} alt={f.nomeArquivo} className="w-full h-full object-cover group-hover:scale-105 transition-transform"/>
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button onClick={() => setAmpliada(f)} className="p-1.5 bg-white/10 rounded-lg">
                <ZoomIn size={15} className="text-white"/>
              </button>
            </div>
          </div>
        ))}
      </div>
      {ampliada && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setAmpliada(null)}>
          <button onClick={() => setAmpliada(null)} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full">
            <X size={20} className="text-white"/>
          </button>
          <img src={ampliada.url} alt={ampliada.nomeArquivo}
            className="max-w-full max-h-full object-contain rounded-xl" onClick={e => e.stopPropagation()}/>
        </div>
      )}
    </div>
  )
}
