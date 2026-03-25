// ============================================
// Receipt Preview - DEDOTTO.ai
// Image preview before scan (M17)
// ============================================

'use client'

import { useState, useEffect, useCallback } from 'react'
import { X, ZoomIn, ZoomOut, RotateCw, FileImage, AlertCircle } from 'lucide-react'
import Image from 'next/image'

// ============================================
// Types
// ============================================

interface ReceiptPreviewProps {
  file: File | null
  onRemove?: () => void
  onConfirm?: () => void
  className?: string
}

// ============================================
// Component
// ============================================

export function ReceiptPreview({
  file,
  onRemove,
  onConfirm,
  className = '',
}: ReceiptPreviewProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Generate preview URL
  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }

    // PDF files can't be previewed as images
    if (file.type === 'application/pdf') {
      setPreview(null)
      return
    }

    setLoading(true)
    setError(null)

    const reader = new FileReader()

    reader.onload = (e) => {
      setPreview(e.target?.result as string)
      setLoading(false)
    }

    reader.onerror = () => {
      setError('Errore nel caricamento dell\'anteprima')
      setLoading(false)
    }

    reader.readAsDataURL(file)

    return () => {
      reader.abort()
    }
  }, [file])

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(z + 0.25, 3))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(z - 0.25, 0.5))
  }, [])

  const handleRotate = useCallback(() => {
    setRotation((r) => (r + 90) % 360)
  }, [])

  const handleRemove = useCallback(() => {
    setPreview(null)
    setZoom(1)
    setRotation(0)
    onRemove?.()
  }, [onRemove])

  if (!file) return null

  const isPDF = file.type === 'application/pdf'

  return (
    <div className={`bg-white rounded-card-lg shadow-card overflow-hidden ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <FileImage className="h-5 w-5 text-gray-400" />
          <span className="text-sm font-medium text-gray-700 truncate max-w-[200px]">
            {file.name}
          </span>
          <span className="text-xs text-gray-400">
            ({(file.size / 1024).toFixed(1)} KB)
          </span>
        </div>
        <button
          onClick={handleRemove}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Rimuovi file"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      {/* Preview area */}
      <div className="relative bg-gray-50 min-h-[300px] flex items-center justify-center overflow-hidden">
        {loading && (
          <div className="flex flex-col items-center gap-2 text-gray-500">
            <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full" />
            <span className="text-sm">Caricamento anteprima...</span>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-2 text-error-500">
            <AlertCircle className="h-8 w-8" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {isPDF && (
          <div className="flex flex-col items-center gap-3 text-gray-500">
            <div className="p-4 bg-red-100 rounded-full">
              <FileImage className="h-12 w-12 text-red-500" />
            </div>
            <span className="text-sm font-medium">Documento PDF</span>
            <span className="text-xs text-gray-400">
              L'anteprima non è disponibile per i PDF
            </span>
          </div>
        )}

        {preview && !loading && !error && (
          <div
            className="transition-transform duration-200 max-w-full max-h-[400px]"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
            }}
          >
            <Image
              src={preview}
              alt="Anteprima scontrino"
              width={400}
              height={400}
              className="max-w-full h-auto object-contain"
              style={{ maxHeight: '400px' }}
            />
          </div>
        )}
      </div>

      {/* Controls */}
      {preview && !isPDF && (
        <div className="flex items-center justify-center gap-2 px-4 py-3 border-t border-gray-100 bg-gray-50">
          <button
            onClick={handleZoomOut}
            disabled={zoom <= 0.5}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Riduci zoom"
          >
            <ZoomOut className="h-5 w-5 text-gray-600" />
          </button>
          <span className="text-sm text-gray-500 w-16 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={zoom >= 3}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Aumenta zoom"
          >
            <ZoomIn className="h-5 w-5 text-gray-600" />
          </button>
          <div className="w-px h-6 bg-gray-300 mx-2" />
          <button
            onClick={handleRotate}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            aria-label="Ruota immagine"
          >
            <RotateCw className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 p-4 border-t border-gray-100">
        <button
          onClick={handleRemove}
          className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 font-medium rounded-btn hover:bg-gray-50 transition-colors"
        >
          Cambia file
        </button>
        {onConfirm && (
          <button
            onClick={onConfirm}
            className="flex-1 py-3 px-4 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-btn transition-colors"
          >
            Analizza scontrino
          </button>
        )}
      </div>
    </div>
  )
}

export default ReceiptPreview
