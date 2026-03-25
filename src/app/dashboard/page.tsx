'use client';

// ============================================
// Dashboard/Upload Page - DEDOTTO.ai
// With Stripe Payment Integration + Auth
// ============================================

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { signOut } from '@/lib/auth-client';
import WarningsPanel from '@/components/WarningsPanel';
import type { Warning } from '@/types';

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  preview: string;
  base64: string;
}

interface AnalysisResult {
  success: boolean;
  detrazioni: Array<{
    detrazione: string;
    importoSpeso: number;
    recuperabile: number;
    categoria?: string;
  }>;
  totaleRecuperabile: number;
  warnings?: Warning[];
  pdfBase64?: string;
  scanId?: string; // For authenticated users
}

export default function DashboardPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { user, isLoading: authLoading } = useAuth();

  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [isDevMode, setIsDevMode] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Check if running on localhost (client-side only to avoid hydration mismatch)
  useEffect(() => {
    setIsDevMode(window.location.hostname === 'localhost');
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      window.location.href = '/';
    } catch (error) {
      console.error('Sign out error:', error);
      setIsSigningOut(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const base64 = await fileToBase64(file);

      const newFile: UploadedFile = {
        id: `${Date.now()}-${i}`,
        name: file.name,
        size: formatFileSize(file.size),
        preview: URL.createObjectURL(file),
        base64: base64.split(',')[1], // Remove data:image/...;base64, prefix
      };

      setFiles((prev) => [...prev, newFile]);
    }

    // Reset input
    e.target.value = '';
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAnalyze = async () => {
    if (files.length === 0) return;

    setIsAnalyzing(true);
    setResults(null);

    try {
      const images = files.map((f) => f.base64);

      const response = await fetch('/api/analyze-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images }),
      });

      const result = await response.json();

      // Store result in sessionStorage for payment page
      sessionStorage.setItem('dedotto_results', JSON.stringify(result));

      // Show results inline (DEV MODE)
      setResults(result);

      // TODO: Re-enable for production payment flow
      // router.push('/payment');
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Errore durante l\'analisi. Riprova.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!results?.pdfBase64) {
      alert('PDF non disponibile. Completa il pagamento per sbloccare.');
      return;
    }
    const link = document.createElement('a');
    link.href = `data:application/pdf;base64,${results.pdfBase64}`;
    link.download = `DEDOTTO_Pratica_${new Date().toISOString().split('T')[0]}.pdf`;
    link.click();
  };

  const handlePayment = async () => {
    if (!results) return;

    setIsProcessingPayment(true);
    setPaymentError(null);

    try {
      // Generate a unique session ID for this analysis (fallback for unauthenticated users)
      const sessionId = `dedotto_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Store results in sessionStorage for retrieval after payment
      sessionStorage.setItem('dedotto_results', JSON.stringify(results));
      sessionStorage.setItem('dedotto_session_id', sessionId);

      // Create Stripe Checkout session
      // Use scanId if available (authenticated user), otherwise use sessionId
      const response = await fetch('/api/payment/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scanId: results.scanId, // Will be undefined for unauthenticated users
          sessionId: results.scanId ? undefined : sessionId, // Fallback
          totaleRecuperabile: results.totaleRecuperabile,
        }),
      });

      const data = await response.json();

      if (data.success && data.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Errore creazione sessione pagamento');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentError(
        error instanceof Error
          ? error.message
          : 'Errore durante il pagamento. Riprova.'
      );
      setIsProcessingPayment(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setFiles([]);
    setPaymentError(null);
  };

  const progress = Math.min((files.length / 5) * 100, 100);

  return (
    <div className="flex flex-col min-h-screen max-w-[480px] mx-auto bg-[#F9FAFB] relative">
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
        <div className="flex items-center gap-2">
          {authLoading ? (
            <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 truncate max-w-[120px]">
                {user.email}
              </span>
              <button
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                {isSigningOut ? '...' : 'Esci'}
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="text-sm font-medium text-[#10B981] hover:text-[#059669] flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Accedi
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 px-6 pt-6 pb-32">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#111827]">Carica Scontrini</h1>
          <p className="text-[#6B7280] text-sm mt-1">
            Aggiungi le tue spese detraibili per iniziare il recupero.
          </p>
        </div>

        {/* Upload Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="dashed-border bg-white p-8 flex flex-col items-center justify-center text-center transition-all hover:bg-emerald-50/30 cursor-pointer mb-6"
        >
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-[#111827]">Scatta o Carica File</h3>
          <p className="text-sm text-[#6B7280] mt-2 px-4">
            Sgualciti, scuri, mossi...<br />La nostra AI legge tutto.
          </p>
        </div>

        {/* Hidden File Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-3 mb-8">
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center justify-center gap-3 bg-[#10B981] hover:bg-[#059669] text-white font-bold py-4 rounded-xl transition-all active:scale-[0.98] shadow-sm"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Apri Fotocamera
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-3 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-xl transition-all active:scale-[0.98] shadow-sm"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Scegli da Galleria
          </button>
        </div>

        {/* Files Section */}
        {files.length > 0 && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-[#111827]">
                Scontrini Caricati: <span className="text-[#10B981]">{files.length}</span>
              </h2>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-sm font-semibold text-[#10B981] hover:underline flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Aggiungi Altro
              </button>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 h-1.5 rounded-full mb-6 overflow-hidden">
              <div
                className="bg-[#10B981] h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            {/* Files List */}
            <div className="space-y-3">
              {files.map((file, index) => (
                <div
                  key={file.id}
                  className="fade-in-up bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#111827] truncate">{file.name}</p>
                    <p className="text-xs text-[#6B7280]">{file.size} • Pronto</p>
                  </div>
                  <button
                    onClick={() => removeFile(file.id)}
                    className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Helper Text */}
        {!results && (
          <div className="mt-8 text-center">
            <p className="text-xs text-[#9CA3AF] flex items-center justify-center gap-2">
              <svg className="w-4 h-4 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              I tuoi dati sono cifrati e protetti secondo GDPR
            </p>
            <p className="text-xs text-[#9CA3AF] mt-1">
              Puoi caricarne quanti vuoi per una singola pratica
            </p>
          </div>
        )}

        {/* Results Section (DEV MODE) */}
        {results && (
          <div className="mt-8 space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#111827]">Analisi Completata!</h3>
                  <p className="text-sm text-gray-600">{results.detrazioni.length} detrazioni trovate</p>
                </div>
              </div>

              {/* Detrazioni List */}
              <div className="space-y-3 mb-4">
                {results.detrazioni.map((d, i) => (
                  <div key={i} className="bg-white p-4 rounded-xl border border-gray-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-[#111827]">{d.detrazione}</p>
                        <p className="text-sm text-gray-500">Speso: €{d.importoSpeso.toFixed(2)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#10B981]">+€{d.recuperabile.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="bg-[#10B981] text-white p-4 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Totale Recuperabile</span>
                  <span className="text-2xl font-bold">€{results.totaleRecuperabile.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Devils Advocate Warnings */}
            {results.warnings && results.warnings.length > 0 && (
              <WarningsPanel warnings={results.warnings} className="mt-4" />
            )}

            {/* Payment Error */}
            {paymentError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-red-800">Errore Pagamento</p>
                    <p className="text-sm text-red-600">{paymentError}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Primary CTA: Payment */}
              <button
                onClick={handlePayment}
                disabled={isProcessingPayment}
                className="w-full bg-[#10B981] hover:bg-[#059669] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isProcessingPayment ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Reindirizzamento a Stripe...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Sblocca PDF - Paga €19,00
                  </>
                )}
              </button>

              {/* Secondary: Preview PDF (locked) */}
              <button
                onClick={handleDownloadPdf}
                disabled
                className="w-full bg-gray-100 text-gray-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                PDF bloccato - Paga per sbloccare
              </button>

              <button
                onClick={handleReset}
                disabled={isProcessingPayment}
                className="w-full text-gray-500 font-medium py-2 hover:text-gray-700 transition-colors disabled:opacity-50"
              >
                Nuova Analisi
              </button>

              {/* DEV MODE: Skip payment button - only visible on localhost */}
              {isDevMode && (
                <button
                  onClick={() => {
                    if (results?.pdfBase64) {
                      const link = document.createElement('a');
                      link.href = `data:application/pdf;base64,${results.pdfBase64}`;
                      link.download = `DEDOTTO_DEV_${new Date().toISOString().split('T')[0]}.pdf`;
                      link.click();
                    } else {
                      alert('PDF non generato');
                    }
                  }}
                  className="w-full mt-4 bg-yellow-100 border-2 border-dashed border-yellow-400 text-yellow-700 font-mono text-sm py-3 rounded-xl hover:bg-yellow-200 transition-all"
                >
                  DEV: Scarica PDF (skip payment)
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom CTA - Hide when results are shown */}
      {files.length > 0 && !results && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/90 backdrop-blur-lg border-t border-gray-100 p-6 safe-area-bottom z-50">
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-2xl transition-all shadow-[0_4px_20px_rgba(249,115,22,0.3)] flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70"
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full loading-spinner"></div>
                Analizzando...
              </>
            ) : (
              <>
                Analizza Tutto
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
