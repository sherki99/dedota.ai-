'use client';

// ============================================
// Unsubscribe Page - DEDOTTO.ai
// Email Preferences Management
// ============================================

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

type Status = 'loading' | 'ready' | 'saving' | 'success' | 'error';

export default function UnsubscribePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<Status>('loading');
  const [email, setEmail] = useState<string | null>(null);
  const [reminderOptIn, setReminderOptIn] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Decode email from token
  useEffect(() => {
    if (token) {
      try {
        const decoded = atob(token);
        setEmail(decoded);
        setStatus('ready');
      } catch {
        setStatus('error');
        setErrorMessage('Link non valido o scaduto');
      }
    } else {
      setStatus('error');
      setErrorMessage('Token mancante');
    }
  }, [token]);

  const handleUnsubscribe = async () => {
    if (!email) return;

    setStatus('saving');
    setErrorMessage(null);

    try {
      const response = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          reminderOptIn: false,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setReminderOptIn(false);
        setStatus('success');
      } else {
        setStatus('error');
        setErrorMessage(data.error || 'Errore durante il salvataggio');
      }
    } catch (error) {
      setStatus('error');
      setErrorMessage('Errore di connessione');
    }
  };

  const handleResubscribe = async () => {
    if (!email) return;

    setStatus('saving');
    setErrorMessage(null);

    try {
      const response = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          reminderOptIn: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setReminderOptIn(true);
        setStatus('success');
      } else {
        setStatus('error');
        setErrorMessage(data.error || 'Errore durante il salvataggio');
      }
    } catch (error) {
      setStatus('error');
      setErrorMessage('Errore di connessione');
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-[480px] mx-auto bg-[#F9FAFB]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#10B981] rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight text-[#111827]">
            DEDOTTO<span className="text-[#10B981]">.ai</span>
          </span>
        </Link>
      </header>

      <main className="flex-1 px-6 py-12">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          {/* Loading */}
          {status === 'loading' && (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-[#10B981] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Caricamento...</p>
            </div>
          )}

          {/* Error */}
          {status === 'error' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-[#111827] mb-2">Errore</h1>
              <p className="text-gray-500 mb-6">{errorMessage}</p>
              <Link
                href="/"
                className="inline-block bg-[#10B981] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#059669] transition-colors"
              >
                Torna alla Home
              </Link>
            </div>
          )}

          {/* Ready / Success */}
          {(status === 'ready' || status === 'success' || status === 'saving') && (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-bold text-[#111827] mb-2">Preferenze Email</h1>
                <p className="text-gray-500">
                  Gestisci le notifiche per <strong>{email}</strong>
                </p>
              </div>

              {/* Success Message */}
              {status === 'success' && (
                <div className={`${reminderOptIn ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'} border rounded-xl p-4 mb-6`}>
                  <div className="flex items-center gap-3">
                    <svg className={`w-5 h-5 ${reminderOptIn ? 'text-green-500' : 'text-amber-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <p className={`font-medium ${reminderOptIn ? 'text-green-700' : 'text-amber-700'}`}>
                      {reminderOptIn
                        ? 'Preferenze aggiornate! Riceverai i promemoria.'
                        : 'Preferenze aggiornate! Non riceverai piu promemoria.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Current Status */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <h2 className="font-semibold text-[#111827] mb-4">Stato attuale</h2>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-[#111827]">Promemoria fiscali</p>
                    <p className="text-sm text-gray-500">Reminder 730 e rate ristrutturazione</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    reminderOptIn
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {reminderOptIn ? 'Attivi' : 'Disattivati'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {reminderOptIn ? (
                  <button
                    onClick={handleUnsubscribe}
                    disabled={status === 'saving'}
                    className="w-full bg-gray-100 text-gray-700 font-bold py-4 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {status === 'saving' ? (
                      <>
                        <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                        Salvataggio...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                        Disattiva promemoria
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleResubscribe}
                    disabled={status === 'saving'}
                    className="w-full bg-[#10B981] text-white font-bold py-4 rounded-xl hover:bg-[#059669] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {status === 'saving' ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Salvataggio...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        Riattiva promemoria
                      </>
                    )}
                  </button>
                )}

                <Link
                  href="/dashboard"
                  className="block w-full text-center text-[#10B981] font-medium py-3 hover:underline"
                >
                  Vai alla Dashboard
                </Link>
              </div>

              {/* Info */}
              <div className="mt-8 pt-6 border-t border-gray-100">
                <p className="text-xs text-gray-400 text-center">
                  Le email transazionali (conferme pagamento, PDF) verranno sempre inviate.
                  <br />
                  Questa pagina gestisce solo i promemoria periodici.
                </p>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 text-center">
        <p className="text-xs text-gray-400">
          DEDOTTO.ai - Tutti i diritti riservati
        </p>
      </footer>
    </div>
  );
}
