// ============================================
// Drag & Drop Upload - DEDOTTO.ai
// File upload with drag and drop (M16)
// ============================================

'use client'

import { useState, useRef, useCallback, DragEvent, ChangeEvent } from 'react'
import { Upload, X, FileImage, AlertCircle } from 'lucide-react'

// ============================================
// Types
// ============================================

interface DragDropUploadProps {
  onFileSelect: (file: File) => void
  onError?: (error: string) => void
  accept?: string[]
  maxSizeMB?: number
  disabled?: boolean
  className?: string
}

const DEFAULT_ACCEPT = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
const DEFAULT_MAX_SIZE_MB = 5

// ============================================
// Component
// ============================================

export function DragDropUpload({
  onFileSelect,
  onError,
  accept = DEFAULT_ACCEPT,
  maxSizeMB = DEFAULT_MAX_SIZE_MB,
  disabled = false,
  className = '',
}: DragDropUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    if (!accept.includes(file.type)) {
      const acceptedFormats = accept
        .map((t) => t.split('/')[1]?.toUpperCase())
        .join(', ')
      return `Formato non supportato. Usa: ${acceptedFormats}`
    }

    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024
    if (file.size > maxSizeBytes) {
      return `File troppo grande. Max ${maxSizeMB}MB`
    }

    return null
  }, [accept, maxSizeMB])

  const handleFile = useCallback((file: File) => {
    const validationError = validateFile(file)

    if (validationError) {
      setError(validationError)
      onError?.(validationError)
      return
    }

    setError(null)
    onFileSelect(file)
  }, [validateFile, onFileSelect, onError])

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) {
      setIsDragging(true)
    }
  }, [disabled])

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    if (disabled) return

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }, [disabled, handleFile])

  const handleInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
    // Reset input so same file can be selected again
    e.target.value = ''
  }, [handleFile])

  const handleClick = useCallback(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.click()
    }
  }, [disabled])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return (
    <div className={className}>
      <div
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-card-lg p-8
          transition-all duration-200 cursor-pointer
          ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}
          ${isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }
          ${error ? 'border-error-400 bg-error-50' : ''}
        `}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Carica file"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleClick()
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept.join(',')}
          onChange={handleInputChange}
          disabled={disabled}
          className="hidden"
          aria-hidden="true"
        />

        <div className="flex flex-col items-center text-center">
          {/* Icon */}
          <div className={`
            p-4 rounded-full mb-4 transition-colors
            ${isDragging ? 'bg-primary-100' : 'bg-gray-100'}
          `}>
            {isDragging ? (
              <FileImage className="h-8 w-8 text-primary-500" />
            ) : (
              <Upload className="h-8 w-8 text-gray-400" />
            )}
          </div>

          {/* Text */}
          <p className="text-gray-700 font-medium mb-1">
            {isDragging ? 'Rilascia qui il file' : 'Trascina qui il tuo scontrino'}
          </p>
          <p className="text-sm text-gray-500 mb-3">
            oppure <span className="text-primary-600 font-medium">sfoglia</span> per selezionare
          </p>

          {/* Accepted formats */}
          <p className="text-xs text-gray-400">
            Formati: JPG, PNG, WEBP, PDF (max {maxSizeMB}MB)
          </p>
        </div>

        {/* Drag overlay */}
        {isDragging && (
          <div className="absolute inset-0 bg-primary-500/10 rounded-card-lg flex items-center justify-center">
            <div className="bg-white rounded-lg px-4 py-2 shadow-lg">
              <p className="text-primary-600 font-medium">Rilascia per caricare</p>
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-3 flex items-center gap-2 text-error-600 text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
          <button
            onClick={clearError}
            className="ml-auto p-1 hover:bg-error-100 rounded"
            aria-label="Chiudi errore"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export default DragDropUpload
