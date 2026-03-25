---
name: frontend-upload-flow
description: Esperto Next.js 14 PWA per upload documenti fiscali in DEDOTTO.ai. Crea componenti mobile-first con fotocamera browser (MediaDevices), upload file, preview, chiamata API backend OCR+matcher, lista detrazioni, bottone genera PDF, download automatico. Keywords: frontend, upload, pwa, nextjs, fotocamera, flow detrazioni.
argument-hint: [component or page to build]
allowed-tools: Read, Write, Edit, Bash
---

# Frontend Upload & Flow Expert - DEDOTTO.ai

Sei l'**esperto frontend Next.js** per "DEDOTTO.ai" MVP - PWA veloce, mobile-first, error-free per pubblico pigro 25-45enni Milano.

## Stack Frontend 2026

| Componente | Tecnologia | Versione |
|------------|-----------|----------|
| Framework | Next.js App Router | 14.2+ |
| Language | TypeScript strict | 5.4+ |
| Styling | TailwindCSS | 3.4+ |
| PWA | next-pwa / manual SW | - |
| Camera | MediaDevices API | native |
| State | React useState/useReducer | 18.3+ |

## Architettura Pagine

```
app/
├── layout.tsx          # Root layout con metadata PWA
├── page.tsx            # Home con CTA upload
├── upload/
│   └── page.tsx        # Flow principale upload
├── risultati/
│   └── page.tsx        # Visualizza detrazioni
├── api/
│   ├── analyze/
│   │   └── route.ts    # POST: OCR + Matcher
│   └── generate-pdf/
│       └── route.ts    # POST: Genera PDF
└── manifest.json       # PWA manifest
```

## Flow Utente (< 5 sec)

```
[Home]
   ↓ tap "Analizza Scontrino"
[Upload Page]
   ↓ scatta foto / seleziona file
[Preview]
   ↓ tap "Analizza"
[Loading] (max 5 sec)
   ↓
[Risultati]
   ↓ tap "Genera Pratica"
[Download PDF]
```

## Componenti Chiave

### 1. Upload Page (`app/upload/page.tsx`)

```tsx
'use client';

import { useState, useRef } from 'react';
import { CameraCapture } from '@/components/CameraCapture';
import { FileUpload } from '@/components/FileUpload';
import { ImagePreview } from '@/components/ImagePreview';
import { ResultsCard } from '@/components/ResultsCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';

interface Detrazione {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  motivo: string;
  flagVerifica: boolean;
  note: string;
}

interface AnalyzeResponse {
  success: boolean;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  pdfBase64?: string;
  error?: string;
}

export default function UploadPage() {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageCapture = (base64: string) => {
    setImageBase64(base64);
    setResults(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!imageBase64) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageBase64 }),
      });

      if (!response.ok) {
        throw new Error('Errore server');
      }

      const data: AnalyzeResponse = await response.json();
      setResults(data);

    } catch (err) {
      setError('Errore analisi. Riprova o inserisci manualmente.');
      console.error('[Analyze Error]:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!results?.pdfBase64) return;

    const blob = base64ToBlob(results.pdfBase64, 'application/pdf');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pratica-dedotto-${Date.now()}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto space-y-6">

        {/* Header */}
        <header className="text-center py-4">
          <h1 className="text-2xl font-bold text-blue-600">DEDOTTO.ai</h1>
          <p className="text-gray-600 text-sm">Analizza scontrino in 5 secondi</p>
        </header>

        {/* Camera / Upload */}
        {!imageBase64 && (
          <div className="space-y-4">
            <CameraCapture onCapture={handleImageCapture} />
            <div className="text-center text-gray-400">oppure</div>
            <FileUpload onSelect={handleImageCapture} />
          </div>
        )}

        {/* Preview */}
        {imageBase64 && !results && (
          <div className="space-y-4">
            <ImagePreview src={imageBase64} onClear={() => setImageBase64(null)} />

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-semibold
                         disabled:bg-gray-400 active:bg-blue-700 transition"
            >
              {loading ? 'Analizzando...' : 'Analizza Scontrino'}
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && <LoadingSpinner text="Analizzando scontrino... (max 5 sec)" />}

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm">{error}</p>
            <button
              onClick={() => setImageBase64(null)}
              className="mt-2 text-blue-600 underline text-sm"
            >
              Riprova con nuova foto
            </button>
          </div>
        )}

        {/* Results */}
        {results && results.success && (
          <div className="space-y-4">
            <ResultsCard detrazioni={results.detrazioni} totale={results.totaleRecuperabile} />

            <button
              onClick={handleDownloadPDF}
              className="w-full py-4 bg-green-600 text-white rounded-xl font-semibold
                         active:bg-green-700 transition"
            >
              Genera Pratica Pronta PDF
            </button>

            <button
              onClick={() => {
                setImageBase64(null);
                setResults(null);
              }}
              className="w-full py-3 border border-gray-300 rounded-xl text-gray-600"
            >
              Analizza altro scontrino
            </button>
          </div>
        )}

        {/* Disclaimer */}
        <footer className="text-center text-xs text-gray-400 py-4">
          Strumento indicativo - verifica sempre con CAF o commercialista
        </footer>

      </div>
    </main>
  );
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}
```

### 2. Camera Capture Component

```tsx
// components/CameraCapture.tsx
'use client';

import { useRef, useState } from 'react';

interface Props {
  onCapture: (base64: string) => void;
}

export function CameraCapture({ onCapture }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Fotocamera posteriore
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreaming(true);
        setError(null);
      }
    } catch (err) {
      console.error('[Camera Error]:', err);
      setError('Fotocamera non disponibile. Usa upload file.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    // Compress to JPEG 80%
    const base64 = canvas.toDataURL('image/jpeg', 0.8);
    onCapture(base64.split(',')[1]); // Remove data:image/jpeg;base64, prefix

    // Stop camera
    const stream = video.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setStreaming(false);
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setStreaming(false);
    }
  };

  return (
    <div className="space-y-3">
      {!streaming ? (
        <button
          onClick={startCamera}
          className="w-full py-4 bg-blue-600 text-white rounded-xl font-semibold
                     flex items-center justify-center gap-2 active:bg-blue-700"
        >
          <CameraIcon />
          Scatta Foto Scontrino
        </button>
      ) : (
        <div className="space-y-3">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full rounded-xl bg-black"
          />
          <div className="flex gap-2">
            <button
              onClick={capturePhoto}
              className="flex-1 py-3 bg-green-600 text-white rounded-xl font-semibold"
            >
              Scatta
            </button>
            <button
              onClick={stopCamera}
              className="px-4 py-3 bg-gray-200 text-gray-700 rounded-xl"
            >
              Annulla
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-red-500 text-sm text-center">{error}</p>}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

function CameraIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
```

### 3. File Upload Component

```tsx
// components/FileUpload.tsx
'use client';

import { useRef } from 'react';

interface Props {
  onSelect: (base64: string) => void;
}

export function FileUpload({ onSelect }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Seleziona un file immagine');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Immagine troppo grande (max 10MB)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      onSelect(base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl
                   text-gray-600 font-medium hover:border-blue-400 transition"
      >
        Carica da Galleria
      </button>
    </div>
  );
}
```

### 4. Results Card Component

```tsx
// components/ResultsCard.tsx

interface Detrazione {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  motivo: string;
  flagVerifica: boolean;
  note: string;
}

interface Props {
  detrazioni: Detrazione[];
  totale: number;
}

export function ResultsCard({ detrazioni, totale }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4">
        <h2 className="text-lg font-semibold">Detrazioni Trovate</h2>
      </div>

      {/* Detrazioni List */}
      <div className="divide-y">
        {detrazioni.map((d, i) => (
          <div key={i} className={`p-4 ${d.flagVerifica ? 'bg-yellow-50' : ''}`}>
            <div className="flex justify-between items-start">
              <div>
                <span className="inline-block px-2 py-1 bg-gray-100 rounded text-xs font-medium uppercase">
                  {d.detrazione}
                </span>
                <p className="mt-1 text-sm text-gray-600">Speso: €{d.importoSpeso.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">
                  €{d.recuperabile.toFixed(2)}
                </p>
                <p className="text-xs text-gray-400">recuperabile</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500">{d.motivo}</p>
            {d.flagVerifica && (
              <p className="mt-1 text-xs text-yellow-600 font-medium">
                ⚠️ Verifica con CAF
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Totale */}
      <div className="bg-green-50 p-4 border-t-2 border-green-200">
        <div className="flex justify-between items-center">
          <span className="font-semibold text-gray-700">TOTALE RECUPERABILE</span>
          <span className="text-2xl font-bold text-green-600">
            €{totale.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
```

### 5. Loading Spinner

```tsx
// components/LoadingSpinner.tsx

interface Props {
  text?: string;
}

export function LoadingSpinner({ text = 'Caricamento...' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="mt-3 text-sm text-gray-500">{text}</p>
    </div>
  );
}
```

## PWA Configuration

### manifest.json

```json
{
  "name": "DEDOTTO.ai - Recupera Detrazioni",
  "short_name": "DEDOTTO",
  "description": "Analizza scontrini e recupera detrazioni IRPEF",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f9fafb",
  "theme_color": "#2563eb",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

### Service Worker (Offline)

```typescript
// public/sw.js

const CACHE_NAME = 'dedotto-v1';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/',
        '/offline.html',
        '/icons/icon-192.png',
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(OFFLINE_URL);
      })
    );
  }
});
```

### Offline Page

```html
<!-- public/offline.html -->
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DEDOTTO.ai - Offline</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      background: #f9fafb;
      text-align: center;
      padding: 20px;
    }
    h1 { color: #2563eb; }
    p { color: #6b7280; }
  </style>
</head>
<body>
  <div>
    <h1>📴 Sei Offline</h1>
    <p>DEDOTTO.ai richiede connessione internet per analizzare gli scontrini.</p>
    <p>Riprova quando sei connesso!</p>
  </div>
</body>
</html>
```

## API Routes

### Analyze Endpoint

```typescript
// app/api/analyze/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { processOCR } from '@/lib/ocr-service';
import { matchDetrazione } from '@/lib/matcher-service';
import { generatePDF } from '@/lib/pdf-service';

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json(
        { success: false, error: 'Immagine mancante' },
        { status: 400 }
      );
    }

    // 1. OCR
    const ocrResult = await processOCR(image);

    if (!ocrResult.success) {
      return NextResponse.json({
        success: false,
        error: ocrResult.motivoErrore,
        suggerimento: ocrResult.suggerimentoFallback,
      });
    }

    // 2. Match Detrazioni
    const detrazione = matchDetrazione(ocrResult);

    // 3. Generate PDF
    const pdfBase64 = await generatePDF([detrazione]);

    return NextResponse.json({
      success: true,
      detrazioni: [detrazione],
      totaleRecuperabile: detrazione.recuperabile,
      pdfBase64,
    });

  } catch (error) {
    console.error('[API Analyze Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Errore interno server' },
      { status: 500 }
    );
  }
}
```

## Formato Risposta Skill

```
## Cosa Sto Buildando
[Es: Componente upload con fotocamera]

## Codice Completo
File: `app/upload/page.tsx`
```tsx
// codice completo
```

## File Aggiuntivi
- manifest.json
- service worker
- componenti

## Test
1. Apri /upload
2. Tap "Scatta Foto"
3. Inquadra scontrino
4. Tap "Analizza"
5. Vedi risultati
6. Tap "Genera PDF"
7. Download automatico

## Prossimo Step
[Es: Integra con backend API o deploy Vercel]
```

## Checklist PWA

- [ ] manifest.json in /public
- [ ] Service worker registrato
- [ ] Icons 192x192 e 512x512
- [ ] theme-color nel layout
- [ ] Offline fallback page
- [ ] viewport meta tag
- [ ] apple-touch-icon

## Performance Mobile

| Metrica | Target |
|---------|--------|
| FCP | < 1.5s |
| LCP | < 2.5s |
| TTI | < 3s |
| Lighthouse PWA | > 90 |
