'use client';

// ============================================
// Payment Success Page - DEDOTTO.ai
// ============================================

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface PaymentStatus {
  paid: boolean;
  status: string;
  customerEmail?: string;
  metadata?: {
    dedotto_session_id?: string;
    totale_recuperabile?: string;
  };
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const stripeSessionId = searchParams.get('session_id');

  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pdfDownloading, setPdfDownloading] = useState(false);

  useEffect(() => {
    if (!stripeSessionId) {
      setError('Sessione di pagamento non trovata');
      setLoading(false);
      return;
    }

    verifyPayment();
  }, [stripeSessionId]);

  const verifyPayment = async () => {
    try {
      const response = await fetch(`/api/payment/webhook?session_id=${stripeSessionId}`);
      const data = await response.json();

      if (response.ok && data.paid) {
        setPaymentStatus(data);
      } else {
        setError('Pagamento non confermato. Contatta il supporto.');
      }
    } catch (err) {
      console.error('Error verifying payment:', err);
      setError('Errore verifica pagamento');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    // Get results from sessionStorage
    const resultsJson = sessionStorage.getItem('dedotto_results');

    if (!resultsJson) {
      alert('Dati analisi non trovati. Ricarica la pagina o esegui una nuova analisi.');
      return;
    }

    try {
      setPdfDownloading(true);
      const results = JSON.parse(resultsJson);

      if (results.pdfBase64) {
        // Download existing PDF
        const link = document.createElement('a');
        link.href = `data:application/pdf;base64,${results.pdfBase64}`;
        link.download = `DEDOTTO_Pratica_${new Date().toISOString().split('T')[0]}.pdf`;
        link.click();
      } else {
        // Generate new PDF (if needed)
        alert('PDF non disponibile. Contatta il supporto.');
      }
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Errore download PDF');
    } finally {
      setPdfDownloading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Verifica pagamento in corso...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] px-6">
        <div className="max-w-md text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-[#1F2937] mb-4">Errore Pagamento</h1>
          <p className="text-gray-600 mb-8">{error}</p>
          <div className="space-y-3">
            <Link
              href="/dashboard"
              className="block w-full bg-[#10B981] hover:bg-[#059669] text-white font-bold py-4 rounded-xl transition-all"
            >
              Torna alla Dashboard
            </Link>
            <a
              href="mailto:supporto@dedotto.ai"
              className="block w-full text-gray-500 font-medium py-2 hover:text-gray-700"
            >
              Contatta Supporto
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] px-6">
      <div className="max-w-md w-full">
        {/* Success Animation */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <svg className="w-12 h-12 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-[#1F2937] mb-2">Pagamento Completato!</h1>
          <p className="text-gray-600">Grazie per aver scelto DEDOTTO.ai</p>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="font-bold text-[#1F2937] mb-4">Riepilogo Ordine</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Prodotto</span>
              <span className="font-medium">Pratica Pronta PDF</span>
            </div>

            {paymentStatus?.metadata?.totale_recuperabile && (
              <div className="flex justify-between">
                <span className="text-gray-500">Risparmio Stimato</span>
                <span className="font-bold text-[#10B981]">
                  €{parseFloat(paymentStatus.metadata.totale_recuperabile).toFixed(2)}
                </span>
              </div>
            )}

            <div className="flex justify-between pt-3 border-t border-gray-100">
              <span className="text-gray-500">Totale Pagato</span>
              <span className="font-bold text-[#1F2937]">€19,00</span>
            </div>

            {paymentStatus?.customerEmail && (
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Email</span>
                <span className="text-gray-400">{paymentStatus.customerEmail}</span>
              </div>
            )}
          </div>
        </div>

        {/* Download Button */}
        <div className="space-y-3">
          <button
            onClick={handleDownloadPdf}
            disabled={pdfDownloading}
            className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70"
          >
            {pdfDownloading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Preparazione PDF...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Scarica PDF Pratica Pronta
              </>
            )}
          </button>

          <Link
            href="/dashboard"
            className="block w-full text-center bg-white border border-gray-200 text-gray-700 font-bold py-4 rounded-xl hover:bg-gray-50 transition-all"
          >
            Nuova Analisi
          </Link>
        </div>

        {/* Instructions */}
        <div className="mt-8 p-4 bg-blue-50 rounded-xl">
          <h3 className="font-bold text-blue-800 text-sm mb-2">Prossimi Passi:</h3>
          <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
            <li>Scarica il PDF della tua pratica</li>
            <li>Conserva gli scontrini originali</li>
            <li>Porta tutto al tuo CAF o commercialista</li>
            <li>Compila il Quadro E del modello 730</li>
          </ol>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-8">
          Una copia del PDF è stata inviata anche alla tua email.
        </p>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Caricamento...</p>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
