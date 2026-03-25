'use client'

// ============================================
// User Profile Page - DEDOTTO.ai
// Account settings and preferences
// ============================================

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'
import { createClient } from '@/lib/supabase'

interface UserProfile {
  id: string
  email: string
  isPremium: boolean
  premiumSince: string | null
  reminderOptIn: boolean
  createdAt: string
  scanCount: number
  totalRecuperabile: number
}

export default function ProfilePage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth?redirectTo=/profile')
    }
  }, [user, authLoading, router])

  // Fetch profile data
  useEffect(() => {
    if (user) {
      fetchProfile()
    }
  }, [user])

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/user/profile')
      if (response.ok) {
        const data = await response.json()
        setProfile(data)
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReminderToggle = async () => {
    if (!profile) return

    setIsSaving(true)
    setMessage(null)

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminderOptIn: !profile.reminderOptIn }),
      })

      if (response.ok) {
        setProfile({ ...profile, reminderOptIn: !profile.reminderOptIn })
        setMessage({ type: 'success', text: 'Preferenze aggiornate' })
      } else {
        setMessage({ type: 'error', text: 'Errore nel salvataggio' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Errore di connessione' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Sei sicuro di voler eliminare il tuo account? Questa azione non puo essere annullata.'
    )

    if (!confirmed) return

    try {
      const response = await fetch('/api/user/delete', { method: 'DELETE' })

      if (response.ok) {
        const supabase = createClient()
        await supabase.auth.signOut()
        router.push('/?deleted=true')
      } else {
        setMessage({ type: 'error', text: 'Errore durante la cancellazione' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Errore di connessione' })
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-emerald-600 rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || !profile) {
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
          <h1 className="text-xl font-bold text-gray-900">Profilo</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Message */}
        {message && (
          <div
            className={`p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Account Info */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Account</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="text-sm text-gray-500">Email</label>
              <p className="text-gray-900">{profile.email}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Membro dal</label>
              <p className="text-gray-900">
                {new Date(profile.createdAt).toLocaleDateString('it-IT', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Stato</label>
              <div className="flex items-center gap-2 mt-1">
                {profile.isPremium ? (
                  <>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      Premium
                    </span>
                    {profile.premiumSince && (
                      <span className="text-sm text-gray-500">
                        dal {new Date(profile.premiumSince).toLocaleDateString('it-IT')}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Free
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Statistiche</h2>
          </div>
          <div className="p-6 grid grid-cols-2 gap-6">
            <div>
              <p className="text-3xl font-bold text-gray-900">{profile.scanCount}</p>
              <p className="text-sm text-gray-500">Scansioni totali</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-emerald-600">
                {profile.totalRecuperabile.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500">Totale recuperabile</p>
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Preferenze</h2>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Email di promemoria</p>
                <p className="text-sm text-gray-500">
                  Ricevi promemoria per scadenze 730 e rate ristrutturazione
                </p>
              </div>
              <button
                onClick={handleReminderToggle}
                disabled={isSaving}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  profile.reminderOptIn ? 'bg-emerald-600' : 'bg-gray-300'
                } ${isSaving ? 'opacity-50 cursor-wait' : 'cursor-pointer'}`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    profile.reminderOptIn ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Azioni</h2>
          </div>
          <div className="p-6 space-y-4">
            <Link
              href="/history"
              className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span className="font-medium text-gray-900">Cronologia scansioni</span>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="font-medium text-gray-900">Esci</span>
              </div>
            </button>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-red-100 bg-red-50">
            <h2 className="text-lg font-semibold text-red-900">Zona pericolosa</h2>
          </div>
          <div className="p-6">
            <p className="text-sm text-gray-600 mb-4">
              Elimina il tuo account e tutti i dati associati. Questa azione non puo essere annullata.
            </p>
            <button
              onClick={handleDeleteAccount}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
            >
              Elimina Account
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
