'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  TrendingUp,
  HelpCircle,
  Camera,
  Image as ImageIcon,
  PlusCircle,
  X,
  ShieldCheck,
  Sparkles,
  Loader2,
} from 'lucide-react';

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  preview: string;
  status: 'ready' | 'uploading' | 'error';
}

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadedFile[]>([
    {
      id: '1',
      name: 'Scontrino_Farmacia_2024.jpg',
      size: '1.2 MB',
      preview:
        'https://images.unsplash.com/photo-1554224155-1696413575b3?q=80&w=200&h=200&auto=format&fit=crop',
      status: 'ready',
    },
    {
      id: '2',
      name: 'Fattura_Dentista_Gen.pdf',
      size: '850 KB',
      preview:
        'https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?q=80&w=200&h=200&auto=format&fit=crop',
      status: 'ready',
    },
  ]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    Array.from(selectedFiles).forEach((file) => {
      const newFile: UploadedFile = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: formatFileSize(file.size),
        preview: URL.createObjectURL(file),
        status: 'ready',
      };
      setFiles((prev) => [...prev, newFile]);
    });

    event.target.value = '';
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

    // Simulate analysis
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Navigate to dashboard with files
    router.push('/dashboard');
  };

  const progress = files.length > 0 ? Math.min((files.length / 5) * 100, 100) : 0;

  return (
    <div className="flex flex-col min-h-screen max-w-[480px] mx-auto bg-[#F9FAFB] relative">
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#10B981] rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-[#111827]">
            DEDOTTO<span className="text-[#10B981]">.ai</span>
          </span>
        </Link>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
          <HelpCircle className="w-6 h-6 text-[#6B7280]" />
        </button>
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
            <Camera className="w-8 h-8 text-[#10B981]" />
          </div>
          <h3 className="text-lg font-semibold text-[#111827]">Scatta o Carica File</h3>
          <p className="text-sm text-[#6B7280] mt-2 px-4">
            Sgualciti, scuri, mossi...
            <br />
            La nostra AI legge tutto.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-3 mb-8">
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center justify-center gap-3 bg-[#10B981] hover:bg-[#059669] text-white font-bold py-4 rounded-xl transition-all active:scale-[0.98] shadow-sm"
          >
            <Camera className="w-5 h-5" />
            Apri Fotocamera
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-3 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-xl transition-all active:scale-[0.98] shadow-sm"
          >
            <ImageIcon className="w-5 h-5" />
            Scegli da Galleria
          </button>
        </div>

        {/* Preview Section */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-[#111827]">
            Scontrini Caricati: <span className="text-[#10B981]">{files.length}</span>
          </h2>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-sm font-semibold text-[#10B981] hover:underline flex items-center gap-1"
          >
            <PlusCircle className="w-4 h-4" />
            Aggiungi Altro
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 h-1.5 rounded-full mb-6 overflow-hidden">
          <div
            className="bg-[#10B981] h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={file.preview}
                  alt={file.name}
                  className="w-full h-full object-cover opacity-80"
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
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}

          {files.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Nessun file caricato</p>
              <p className="text-xs mt-1">Carica i tuoi scontrini per iniziare</p>
            </div>
          )}
        </div>

        {/* Bottom Helper Text */}
        <div className="mt-8 text-center">
          <p className="text-xs text-[#9CA3AF] flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />I tuoi dati sono cifrati e protetti
            secondo GDPR
          </p>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Puoi caricarne quanti vuoi per una singola pratica
          </p>
        </div>
      </main>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/90 backdrop-blur-lg border-t border-gray-100 p-6 safe-area-bottom z-50">
        <button
          onClick={handleAnalyze}
          disabled={files.length === 0 || isAnalyzing}
          className={`w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-2xl transition-all shadow-[0_4px_20px_rgba(249,115,22,0.3)] flex items-center justify-center gap-2 active:scale-[0.98] ${
            files.length === 0 || isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analizzando...
            </>
          ) : (
            <>
              Analizza Tutto
              <Sparkles className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
