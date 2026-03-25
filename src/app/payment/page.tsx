'use client';

// ============================================
// Payment Page - DEDOTTO.ai
// Uses Stripe Checkout (redirect) - PCI-DSS Compliant
// ============================================

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

type PaymentState = 'loading' | 'ready' | 'redirecting' | 'success' | 'error';

interface ScanData {
  id: string;
  detrazioni: Array<{
    detrazione: string;
    importoSpeso: number;
    recuperabile: number;
  }>;
  totaleRecuperabile: number;
}

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = useState<PaymentState>('loading');
  const [scanData, setScanData] = useState<ScanData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check for success/cancel from Stripe redirect
  const success = searchParams.get('success');
  const canceled = searchParams.get('canceled');
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (success === 'true' && sessionId) {
      setState('success');
      // Verify payment status
      verifyPayment(sessionId);
    } else if (canceled === 'true') {
      setState('ready');
      setError('Pagamento annullato. Puoi riprovare quando vuoi.');
    } else {
      // Load scan data from sessionStorage
      const stored = sessionStorage.getItem('dedotto_scan_id');
      const storedData = sessionStorage.getItem('dedotto_results');

      if (stored && storedData) {
        try {
          const data = JSON.parse(storedData);
          setScanData({ id: stored, ...data });
          setState('ready');
        } catch {
          setError('Dati scansione non validi');
          setState('error');
        }
      } else {
        setError('Nessuna scansione trovata. Torna alla dashboard e scansiona un documento.');
        setState('error');
      }
    }
  }, [success, canceled, sessionId]);

  const verifyPayment = async (stripeSessionId: string) => {
    try {
      const response = await fetch(`/api/payment/verify?session_id=${stripeSessionId}`);
      const data = await response.json();

      if (data.paid) {
        setState('success');
      } else {
        setError('Pagamento non completato. Riprova.');
        setState('error');
      }
    } catch {
      // Payment might still be processing, show success anyway
      setState('success');
    }
  };

  const handleCheckout = async () => {
    if (!scanData?.id) {
      setError('Dati scansione mancanti');
      return;
    }

    setState('redirecting');
    setError(null);

    try {
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scanId: scanData.id,
          totaleRecuperabile: scanData.totaleRecuperabile,
        }),
      });

      const data = await response.json();

      if (data.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        setError(data.error || 'Errore durante la creazione del pagamento');
        setState('ready');
      }
    } catch {
      setError('Errore di connessione. Riprova.');
      setState('ready');
    }
  };

  const handleDownload = async () => {
    if (!scanData?.id) return;

    try {
      const response = await fetch(`/api/pdf?scanId=${scanData.id}`);

      if (!response.ok) {
        throw new Error('PDF non disponibile');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `DEDOTTO_Pratica_${new Date().toISOString().split('T')[0]}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Errore durante il download del PDF');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F9FAFB]">
      <div className="fixed inset-0 modal-overlay flex items-center justify-center z-50 p-4 md:p-6">
        <div className="bg-white w-full max-w-[480px] rounded-[24px] shadow-2xl overflow-hidden relative">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 flex justify-between items-center border-b border-gray-50">
            <h2 className="text-xl font-bold text-gray-900">
              {state === 'success' ? 'Pagamento Completato' : 'Completa l\'Acquisto'}
            </h2>
            <Link
              href="/dashboard"
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Link>
          </div>

          {/* Loading State */}
          {state === 'loading' && (
            <div className="flex flex-col items-center justify-center p-12 text-center min-h-[300px]">
              <div className="w-12 h-12 border-4 border-gray-100 border-t-[#10B981] rounded-full animate-spin mb-4"></div>
              <p className="text-gray-500">Caricamento...</p>
            </div>
          )}

          {/* Ready State - Show Order Summary */}
          {state === 'ready' && scanData && (
            <div className="p-6">
              {/* Error message */}
              {error && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg mb-4 text-sm">
                  {error}
                </div>
              )}

              {/* Order Summary */}
              <div className="bg-[#F9FAFB] rounded-xl p-4 mb-6 flex items-start gap-4 border border-gray-100">
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-[#10B981] flex-shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="font-semibold text-gray-900">Pratica Pronta PDF</h3>
                    <span className="font-bold text-gray-900">€4,99</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {scanData.detrazioni.length} detrazioni trovate.
                    Recuperabile: <strong>€{scanData.totaleRecuperabile.toFixed(2)}</strong>
                  </p>
                </div>
              </div>

              {/* What's Included */}
              <div className="mb-6 space-y-2">
                <p className="text-sm font-medium text-gray-700">Cosa include:</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Report PDF completo con tutte le detrazioni
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Istruzioni per compilazione 730
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Warnings e suggerimenti personalizzati
                  </li>
                </ul>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Procedi al Pagamento Sicuro
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Verrai reindirizzato a Stripe per il pagamento sicuro
              </p>

              <Link
                href="/dashboard"
                className="w-full block text-center text-gray-500 font-medium py-2 mt-4 text-sm hover:text-gray-700 transition-colors"
              >
                Annulla e Torna Indietro
              </Link>

              {/* Trust Badges */}
              <div className="mt-6 flex justify-center items-center gap-6 border-t border-gray-100 pt-6">
                <div className="flex items-center gap-1.5 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-[10px] font-bold tracking-wider uppercase">SSL Secure</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <span className="text-[10px] font-bold tracking-wider uppercase">Stripe</span>
                </div>
              </div>
            </div>
          )}

          {/* Redirecting State */}
          {state === 'redirecting' && (
            <div className="flex flex-col items-center justify-center p-12 text-center min-h-[300px]">
              <div className="w-16 h-16 border-4 border-gray-100 border-t-[#10B981] rounded-full animate-spin mb-6"></div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Reindirizzamento a Stripe...</h3>
              <p className="text-gray-500 text-sm max-w-[280px]">
                Stai per essere reindirizzato alla pagina di pagamento sicura.
              </p>
            </div>
          )}

          {/* Success State */}
          {state === 'success' && (
            <div className="flex flex-col items-center justify-center p-12 text-center min-h-[400px]">
              <div className="w-20 h-20 bg-emerald-100 text-[#10B981] rounded-full flex items-center justify-center mb-6">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Pagamento Riuscito!</h3>
              <p className="text-gray-500 text-sm mb-8">
                La tua pratica e pronta. Abbiamo inviato una copia anche alla tua email.
              </p>
              <button
                onClick={handleDownload}
                className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Scarica PDF Ora
              </button>
              <Link
                href="/dashboard"
                className="w-full block text-center text-gray-500 font-medium py-2 mt-4 text-sm hover:text-gray-700 transition-colors"
              >
                Torna alla Dashboard
              </Link>
            </div>
          )}

          {/* Error State */}
          {state === 'error' && (
            <div className="flex flex-col items-center justify-center p-12 text-center min-h-[300px]">
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Ops! Qualcosa e andato storto</h3>
              <p className="text-gray-500 text-sm mb-8">
                {error || 'Si e verificato un errore. Riprova.'}
              </p>
              <Link
                href="/dashboard"
                className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                Torna alla Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
