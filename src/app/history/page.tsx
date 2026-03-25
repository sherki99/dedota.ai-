'use client'

// ============================================
// Scan History Page - DEDOTTO.ai
// View all past scans
// ============================================

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'

interface Scan {
  id: string
  createdAt: string
  totaleRecuperabile: number
  paymentStatus: string
  detrazioniCount: number
}

export default function HistoryPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [scans, setScans] = useState<Scan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all')

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth?redirectTo=/history')
    }
  }, [user, authLoading, router])

  // Fetch scans
  useEffect(() => {
    if (user) {
      fetchScans()
    }
  }, [user])

  const fetchScans = async () => {
    try {
      const response = await fetch('/api/user/scans')
      if (response.ok) {
        const data = await response.json()
        setScans(data.scans || [])
      }
    } catch (error) {
      console.error('Failed to fetch scans:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadPDF = async (scanId: string) => {
    try {
      const response = await fetch(`/api/scan/${scanId}/pdf`)

      if (response.status === 402) {
        // Payment required - redirect to payment
        router.push(`/payment?scanId=${scanId}`)
        return
      }

      if (!response.ok) {
        throw new Error('Download failed')
      }

      const data = await response.json()

      if (data.pdfBase64) {
        // Create download link from base64
        const link = document.createElement('a')
        link.href = `data:application/pdf;base64,${data.pdfBase64}`
        link.download = `DEDOTTO_${scanId.slice(0, 8)}_${new Date().toISOString().split('T')[0]}.pdf`
        link.click()
      } else if (data.url) {
        // Redirect to signed URL
        window.open(data.url, '_blank')
      }
    } catch (error) {
      console.error('Download error:', error)
      alert('Errore durante il download')
    }
  }

  const handleDeleteScan = async (scanId: string) => {
    const confirmed = window.confirm('Sei sicuro di voler eliminare questa scansione?')
    if (!confirmed) return

    try {
      const response = await fetch(`/api/scan/${scanId}`, { method: 'DELETE' })

      if (response.ok) {
        setScans(scans.filter(s => s.id !== scanId))
      } else {
        alert('Errore durante la cancellazione')
      }
    } catch {
      alert('Errore di connessione')
    }
  }

  const filteredScans = scans.filter(scan => {
    if (filter === 'all') return true
    if (filter === 'completed') return scan.paymentStatus === 'completed'
    if (filter === 'pending') return scan.paymentStatus === 'pending'
    return true
  })

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-emerald-600 rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Cronologia</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Tutte ({scans.length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'completed'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Pagate ({scans.filter(s => s.paymentStatus === 'completed').length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'pending'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            In attesa ({scans.filter(s => s.paymentStatus === 'pending').length})
          </button>
        </div>

        {/* Scans List */}
        {filteredScans.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nessuna scansione trovata</h3>
            <p className="text-gray-500 mb-6">
              {filter === 'all'
                ? 'Non hai ancora effettuato nessuna scansione.'
                : `Non hai scansioni ${filter === 'completed' ? 'pagate' : 'in attesa'}.`}
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nuova Scansione
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredScans.map((scan) => (
              <div
                key={scan.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-mono text-gray-400">
                        #{scan.id.slice(0, 8)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          scan.paymentStatus === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {scan.paymentStatus === 'completed' ? 'Pagato' : 'In attesa'}
                      </span>
                    </div>

                    <p className="text-gray-900 font-medium mb-1">
                      {scan.detrazioniCount} detrazioni trovate
                    </p>

                    <p className="text-sm text-gray-500">
                      {new Date(scan.createdAt).toLocaleDateString('it-IT', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-600">
                      {scan.totaleRecuperabile.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">recuperabile</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  {scan.paymentStatus === 'completed' ? (
                    <button
                      onClick={() => handleDownloadPDF(scan.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Scarica PDF
                    </button>
                  ) : (
                    <Link
                      href={`/payment?scanId=${scan.id}`}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      Acquista PDF
                    </Link>
                  )}

                  <button
                    onClick={() => handleDeleteScan(scan.id)}
                    className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Elimina
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
