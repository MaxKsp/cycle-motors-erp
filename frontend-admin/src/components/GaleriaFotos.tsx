import { useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Camera, Trash2, ZoomIn, X, Upload } from 'lucide-react'
import { api } from '../services/api'

interface Foto {
  id: string; nomeArquivo: string; url: string
  descricao?: string; criadoEm?: string; tamanho?: number
}

interface Props { osId: string; readOnly?: boolean }

export function GaleriaFotos({ osId, readOnly = false }: Props) {
  const qc       = useQueryClient()
  const inputRef  = useRef<HTMLInputElement>(null)
  const [ampliada, setAmpliada] = useState<Foto | null>(null)
  const [uploading, setUploading] = useState(false)

  const { data: fotos = [] } = useQuery<Foto[]>({
    queryKey: ['fotos-os', osId],
    queryFn: () => api.get(`/ordens-servico/${osId}/fotos`).then(r => r.data),
  })

  const deletar = useMutation({
    mutationFn: (id: string) => api.delete(`/ordens-servico/${osId}/fotos/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fotos-os', osId] }),
  })

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append('file', file)
        await api.post(`/ordens-servico/${osId}/fotos`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }
      await qc.invalidateQueries({ queryKey: ['fotos-os', osId] })
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const fmtTamanho = (bytes?: number) => {
    if (!bytes) return ''
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1024 / 1024).toFixed(1) + ' MB'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="section-title flex items-center gap-2"><Camera size={14}/> Fotos ({fotos.length})</p>
        {!readOnly && (
          <>
            <button onClick={() => inputRef.current?.click()} disabled={uploading}
              className="btn-ghost text-xs flex items-center gap-1.5 px-3 py-1.5">
              <Upload size={13}/> {uploading ? 'Enviando...' : 'Adicionar foto'}
            </button>
            <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload}/>
          </>
        )}
      </div>

      {fotos.length === 0 ? (
        <div className="border-2 border-dashed border-borda rounded-xl py-8 text-center">
          <Camera size={28} className="text-subtexto mx-auto mb-2"/>
          <p className="text-subtexto text-sm">Nenhuma foto anexada</p>
          {!readOnly && (
            <button onClick={() => inputRef.current?.click()}
              className="text-xs text-vermelho hover:underline mt-1">
              Clique para adicionar
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {fotos.map(f => (
            <div key={f.id} className="relative group aspect-square rounded-xl overflow-hidden bg-preto-muted border border-borda">
              <img src={f.url} alt={f.nomeArquivo}
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"/>
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => setAmpliada(f)}
                  className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                  <ZoomIn size={15} className="text-white"/>
                </button>
                {!readOnly && (
                  <button onClick={() => deletar.mutate(f.id)}
                    className="p-1.5 bg-vermelho/80 rounded-lg hover:bg-vermelho transition-colors">
                    <Trash2 size={15} className="text-white"/>
                  </button>
                )}
              </div>
              {f.tamanho && (
                <span className="absolute bottom-1 right-1 text-[10px] bg-black/60 text-white px-1 rounded">
                  {fmtTamanho(f.tamanho)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {ampliada && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setAmpliada(null)}>
          <button onClick={() => setAmpliada(null)}
            className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
            <X size={20} className="text-white"/>
          </button>
          <img src={ampliada.url} alt={ampliada.nomeArquivo}
            className="max-w-full max-h-full object-contain rounded-xl"
            onClick={e => e.stopPropagation()}/>
          <p className="absolute bottom-4 text-white/60 text-sm">{ampliada.nomeArquivo}</p>
        </div>
      )}
    </div>
  )
}
