/**
 * Upload Page - DEDOTTO.ai
 * Flow principale: foto → analizza → risultati → PDF
 */

'use client';

import { useState } from 'react';

// ============================================
// TYPES
// ============================================

interface Detrazione {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  aliquotaApplicata: number;
  franchigiaApplicata: number;
  motivo: string;
  flagVerifica: boolean;
  motivoFlag?: string;
  note: string;
}

interface AnalyzeResponse {
  success: boolean;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  pdfBase64?: string;
  error?: string;
  suggerimento?: string;
}

type FlowStep = 'upload' | 'preview' | 'loading' | 'results' | 'error';

// ============================================
// MAIN COMPONENT
// ============================================

export default function UploadPage() {
  const [step, setStep] = useState<FlowStep>('upload');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [results, setResults] = useState<AnalyzeResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Handle image capture from camera or file
  const handleImageCapture = (base64: string) => {
    setImageBase64(base64);
    setStep('preview');
    setResults(null);
    setErrorMsg('');
  };

  // Analyze image via API
  const handleAnalyze = async () => {
    if (!imageBase64) return;

    setStep('loading');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageBase64 }),
      });

      const data: AnalyzeResponse = await response.json();

      if (data.success) {
        setResults(data);
        setStep('results');
      } else {
        setErrorMsg(data.error || 'Errore analisi scontrino');
        setStep('error');
      }
    } catch (err) {
      console.error('[Analyze Error]:', err);
      setErrorMsg('Errore di rete. Verifica connessione e riprova.');
      setStep('error');
    }
  };

  // Download PDF
  const handleDownloadPDF = () => {
    if (!results?.pdfBase64) return;

    const byteCharacters = atob(results.pdfBase64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dedotto-pratica-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Reset flow
  const handleReset = () => {
    setStep('upload');
    setImageBase64(null);
    setResults(null);
    setErrorMsg('');
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-md mx-auto px-4 py-6">

        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-600">DEDOTTO.ai</h1>
          <p className="text-gray-500 mt-1">Recupera detrazioni in 5 secondi</p>
        </header>

        {/* Step: Upload */}
        {step === 'upload' && (
          <UploadStep onCapture={handleImageCapture} />
        )}

        {/* Step: Preview */}
        {step === 'preview' && imageBase64 && (
          <PreviewStep
            imageBase64={imageBase64}
            onAnalyze={handleAnalyze}
            onBack={handleReset}
          />
        )}

        {/* Step: Loading */}
        {step === 'loading' && (
          <LoadingStep />
        )}

        {/* Step: Results */}
        {step === 'results' && results && (
          <ResultsStep
            results={results}
            onDownload={handleDownloadPDF}
            onReset={handleReset}
          />
        )}

        {/* Step: Error */}
        {step === 'error' && (
          <ErrorStep
            message={errorMsg}
            onRetry={handleReset}
          />
        )}

        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-gray-400">
          <p>Strumento indicativo - verifica sempre con CAF</p>
          <p className="mt-1">© 2026 DEDOTTO.ai</p>
        </footer>

      </div>
    </main>
  );
}

// ============================================
// SUB-COMPONENTS
// ============================================

interface UploadStepProps {
  onCapture: (base64: string) => void;
}

function UploadStep({ onCapture }: UploadStepProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 1280, height: 720 }
      });
      setCameraActive(true);
      setCameraError(null);

      // Store stream for later use
      (window as any).__cameraStream = stream;
    } catch (err) {
      setCameraError('Fotocamera non disponibile');
    }
  };

  const captureFromCamera = () => {
    const stream = (window as any).__cameraStream as MediaStream;
    if (!stream) return;

    const video = document.createElement('video');
    video.srcObject = stream;
    video.play();

    video.onloadedmetadata = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(video, 0, 0);

      const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      stream.getTracks().forEach(t => t.stop());
      setCameraActive(false);
      onCapture(base64);
    };
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      onCapture(base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      {/* Camera Button */}
      {!cameraActive ? (
        <button
          onClick={startCamera}
          className="w-full py-5 bg-blue-600 text-white rounded-2xl font-semibold
                     shadow-lg shadow-blue-200 active:scale-[0.98] transition"
        >
          📸 Scatta Foto Scontrino
        </button>
      ) : (
        <div className="space-y-3">
          <div className="aspect-[4/3] bg-black rounded-2xl flex items-center justify-center">
            <p className="text-white">Fotocamera attiva...</p>
          </div>
          <button
            onClick={captureFromCamera}
            className="w-full py-4 bg-green-600 text-white rounded-xl font-semibold"
          >
            Scatta
          </button>
        </div>
      )}

      {cameraError && (
        <p className="text-red-500 text-sm text-center">{cameraError}</p>
      )}

      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-gray-400 text-sm">oppure</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* File Input */}
      <label className="block">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl
                        text-center text-gray-500 cursor-pointer hover:border-blue-400">
          📁 Carica da Galleria
        </div>
      </label>

      {/* Info */}
      <div className="bg-blue-50 p-4 rounded-xl">
        <h3 className="font-semibold text-blue-800 text-sm">Come funziona?</h3>
        <ol className="mt-2 text-xs text-blue-700 space-y-1">
          <li>1. Scatta foto dello scontrino</li>
          <li>2. L'AI estrae i dati automaticamente</li>
          <li>3. Vedi quanto puoi recuperare</li>
          <li>4. Scarica il PDF per il CAF</li>
        </ol>
      </div>
    </div>
  );
}

interface PreviewStepProps {
  imageBase64: string;
  onAnalyze: () => void;
  onBack: () => void;
}

function PreviewStep({ imageBase64, onAnalyze, onBack }: PreviewStepProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <img
          src={`data:image/jpeg;base64,${imageBase64}`}
          alt="Preview scontrino"
          className="w-full rounded-2xl shadow-lg"
        />
        <button
          onClick={onBack}
          className="absolute top-2 right-2 w-8 h-8 bg-white/80 rounded-full
                     flex items-center justify-center shadow"
        >
          ✕
        </button>
      </div>

      <button
        onClick={onAnalyze}
        className="w-full py-5 bg-blue-600 text-white rounded-2xl font-semibold
                   shadow-lg shadow-blue-200 active:scale-[0.98] transition"
      >
        🔍 Analizza Scontrino
      </button>

      <button
        onClick={onBack}
        className="w-full py-3 text-gray-500"
      >
        Scatta nuova foto
      </button>
    </div>
  );
}

function LoadingStep() {
  return (
    <div className="text-center py-16">
      <div className="inline-block w-12 h-12 border-4 border-blue-200 border-t-blue-600
                      rounded-full animate-spin" />
      <p className="mt-4 text-gray-600">Analizzando scontrino...</p>
      <p className="text-sm text-gray-400">Max 5 secondi</p>
    </div>
  );
}

interface ResultsStepProps {
  results: AnalyzeResponse;
  onDownload: () => void;
  onReset: () => void;
}

function ResultsStep({ results, onDownload, onReset }: ResultsStepProps) {
  return (
    <div className="space-y-4">
      {/* Success Banner */}
      <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
        <p className="text-green-800 font-semibold">✅ Analisi completata!</p>
      </div>

      {/* Detrazioni Cards */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-blue-600 text-white p-4">
          <h2 className="font-semibold">Detrazioni Trovate</h2>
        </div>

        <div className="divide-y">
          {results.detrazioni.map((d, i) => (
            <div key={i} className={`p-4 ${d.flagVerifica ? 'bg-yellow-50' : ''}`}>
              <div className="flex justify-between">
                <div>
                  <span className="inline-block px-2 py-1 bg-gray-100 rounded text-xs font-medium uppercase">
                    {d.detrazione}
                  </span>
                  <p className="mt-1 text-sm text-gray-600">
                    Speso: €{d.importoSpeso.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-green-600">
                    €{d.recuperabile.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-400">recuperabile</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-500">{d.motivo}</p>
              {d.flagVerifica && (
                <p className="mt-1 text-xs text-yellow-700 font-medium">
                  ⚠️ {d.motivoFlag || 'Verifica con CAF'}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Totale */}
        <div className="bg-green-100 p-4 border-t-2 border-green-300">
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-800">TOTALE RECUPERABILE</span>
            <span className="text-2xl font-bold text-green-700">
              €{results.totaleRecuperabile.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <button
        onClick={onDownload}
        className="w-full py-5 bg-green-600 text-white rounded-2xl font-semibold
                   shadow-lg shadow-green-200 active:scale-[0.98] transition"
      >
        📄 Genera Pratica Pronta PDF
      </button>

      <button
        onClick={onReset}
        className="w-full py-3 border border-gray-300 rounded-xl text-gray-600"
      >
        Analizza altro scontrino
      </button>
    </div>
  );
}

interface ErrorStepProps {
  message: string;
  onRetry: () => void;
}

function ErrorStep({ message, onRetry }: ErrorStepProps) {
  return (
    <div className="text-center py-8">
      <div className="inline-block w-16 h-16 bg-red-100 rounded-full
                      flex items-center justify-center text-3xl mb-4">
        ❌
      </div>
      <h2 className="text-lg font-semibold text-gray-800">Ops, qualcosa è andato storto</h2>
      <p className="mt-2 text-gray-500">{message}</p>

      <button
        onClick={onRetry}
        className="mt-6 px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold"
      >
        Riprova
      </button>

      <div className="mt-6 p-4 bg-gray-50 rounded-xl text-left">
        <h3 className="font-semibold text-sm text-gray-700">Suggerimenti:</h3>
        <ul className="mt-2 text-xs text-gray-500 space-y-1">
          <li>• Assicurati che lo scontrino sia ben illuminato</li>
          <li>• Evita ombre e riflessi</li>
          <li>• Inquadra solo lo scontrino</li>
          <li>• Se il problema persiste, inserisci i dati manualmente</li>
        </ul>
      </div>
    </div>
  );
}
