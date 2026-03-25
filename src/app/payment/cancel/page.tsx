'use client';

// ============================================
// Payment Cancel Page - DEDOTTO.ai
// ============================================

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] px-6">
      <div className="max-w-md w-full text-center">
        {/* Cancel Icon */}
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-[#1F2937] mb-2">Pagamento Annullato</h1>
        <p className="text-gray-600 mb-8">
          Non ti è stato addebitato nulla. La tua analisi è ancora disponibile.
        </p>

        {/* Reasons */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6 text-left">
          <h2 className="font-bold text-[#1F2937] mb-3">Perché pagare €19?</h2>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>PDF professionale pronto per il CAF</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Codici rigo 730 già compilati</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Risparmio medio garantito €200-800</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Supporto email incluso</span>
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Link
            href="/dashboard"
            className="block w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-xl transition-all"
          >
            Riprova il Pagamento
          </Link>

          <Link
            href="/"
            className="block w-full text-gray-500 font-medium py-2 hover:text-gray-700 transition-colors"
          >
            Torna alla Home
          </Link>
        </div>

        {/* Help */}
        <p className="mt-8 text-sm text-gray-400">
          Problemi con il pagamento?{' '}
          <a href="mailto:supporto@dedotto.ai" className="text-[#10B981] hover:underline">
            Contattaci
          </a>
        </p>

        {/* Debug info (only in dev) */}
        {process.env.NODE_ENV === 'development' && sessionId && (
          <p className="mt-4 text-xs text-gray-300">
            Session: {sessionId}
          </p>
        )}
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
      <div className="w-8 h-8 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PaymentCancelContent />
    </Suspense>
  );
}
