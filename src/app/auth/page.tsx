'use client'

// ============================================
// Auth Page - DEDOTTO.ai
// Magic Link + OAuth Login
// ============================================

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signInWithEmail, signInWithOAuth } from '@/lib/auth-client'
import { useAuth } from '@/components/AuthProvider'
import { Mail, Loader2 } from 'lucide-react'

export default function AuthPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Redirect if already logged in
  if (!authLoading && user) {
    router.push('/dashboard')
    return null
  }

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const { error: signInError } = await signInWithEmail(email)

      if (signInError) {
        setError(signInError.message)
        return
      }

      setEmailSent(true)
    } catch {
      setError('Si e verificato un errore. Riprova.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOAuthSignIn = async (provider: 'google' | 'apple') => {
    setError(null)
    setIsLoading(true)

    try {
      const { error: signInError } = await signInWithOAuth(provider)

      if (signInError) {
        setError(signInError.message)
        setIsLoading(false)
      }
      // OAuth redirects automatically, no need to handle success
    } catch {
      setError('Si e verificato un errore. Riprova.')
      setIsLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">DEDOTTO.ai</h1>
          <p className="mt-2 text-sm text-gray-600">
            Accedi per salvare le tue scansioni
          </p>
        </div>

        {emailSent ? (
          // Email sent confirmation
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Controlla la tua email
            </h2>
            <p className="text-gray-600 mb-4">
              Abbiamo inviato un link magico a <strong>{email}</strong>
            </p>
            <p className="text-sm text-gray-500">
              Clicca sul link nell&apos;email per accedere automaticamente.
            </p>
            <button
              onClick={() => setEmailSent(false)}
              className="mt-6 text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Usa un&apos;altra email
            </button>
          </div>
        ) : (
          // Login form
          <div className="bg-white p-8 rounded-lg shadow-md space-y-6">
            {/* Error message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                {error}
              </div>
            )}

            {/* Email form */}
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@esempio.com"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Invio in corso...
                  </>
                ) : (
                  <>
                    <Mail className="h-5 w-5" />
                    Accedi con Magic Link
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">oppure</span>
              </div>
            </div>

            {/* OAuth buttons */}
            <div className="space-y-3">
              <button
                onClick={() => handleOAuthSignIn('google')}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="text-gray-700 font-medium">Continua con Google</span>
              </button>

              <button
                onClick={() => handleOAuthSignIn('apple')}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                <span className="text-gray-700 font-medium">Continua con Apple</span>
              </button>
            </div>

            {/* Terms */}
            <p className="text-xs text-gray-500 text-center">
              Continuando, accetti i nostri{' '}
              <a href="/legal" className="text-green-600 hover:underline">
                Termini di Servizio
              </a>{' '}
              e la{' '}
              <a href="/legal" className="text-green-600 hover:underline">
                Privacy Policy
              </a>
            </p>

            {/* Dev Mode: Skip Auth */}
            {process.env.NODE_ENV === 'development' && (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-dashed border-yellow-400" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-yellow-600">DEV MODE</span>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-medium py-3 px-4 rounded-lg border-2 border-dashed border-yellow-400 transition flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Continua senza account (Dev)
                </button>
              </>
            )}
          </div>
        )}

        {/* Back to home */}
        <p className="text-center">
          <a href="/" className="text-sm text-gray-600 hover:text-gray-900">
            Torna alla home
          </a>
        </p>
      </div>
    </div>
  )
}
