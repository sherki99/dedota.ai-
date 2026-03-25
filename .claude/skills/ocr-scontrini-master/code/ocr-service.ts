/**
 * OCR Service per DEDOTTO.ai
 * Estrazione testo da scontrini fiscali italiani
 */

import Tesseract, { type RecognizeResult } from 'tesseract.js';

// ============================================
// TYPES
// ============================================

export type TipoSpesa = 'medicine' | 'palestra' | 'asilo' | 'bonifico' | 'medico' | 'altro';

export interface OCRResult {
  success: boolean;
  tipoSpesa: TipoSpesa;
  importo: number | null;
  data: string | null; // YYYY-MM-DD
  testoEstratto: string;
  confidence: number; // 0-100
  motivoErrore?: string;
  suggerimentoFallback?: string;
}

export interface PreProcessOptions {
  maxWidth: number;
  maxHeight: number;
  contrast: number;
  threshold: number;
  grayscale: boolean;
}

// ============================================
// DEFAULT CONFIG
// ============================================

const DEFAULT_PREPROCESS: PreProcessOptions = {
  maxWidth: 1024,
  maxHeight: 1024,
  contrast: 1.5,
  threshold: 128,
  grayscale: true,
};

// ============================================
// PRE-PROCESSING
// ============================================

export function preProcessImage(
  canvas: HTMLCanvasElement,
  options: Partial<PreProcessOptions> = {}
): HTMLCanvasElement {
  const opts = { ...DEFAULT_PREPROCESS, ...options };
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context non disponibile');

  // 1. Resize
  const ratio = Math.min(
    opts.maxWidth / canvas.width,
    opts.maxHeight / canvas.height,
    1
  );

  if (ratio < 1) {
    const newCanvas = document.createElement('canvas');
    newCanvas.width = canvas.width * ratio;
    newCanvas.height = canvas.height * ratio;
    const newCtx = newCanvas.getContext('2d')!;
    newCtx.drawImage(canvas, 0, 0, newCanvas.width, newCanvas.height);
    canvas = newCanvas;
  }

  // 2. Grayscale + Contrast
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    // Grayscale
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

    // Contrast
    const adjusted = ((gray - 128) * opts.contrast) + 128;

    // Threshold (binarize)
    const final = adjusted > opts.threshold ? 255 : 0;

    data[i] = final;     // R
    data[i + 1] = final; // G
    data[i + 2] = final; // B
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

// ============================================
// PATTERN MATCHING
// ============================================

const PATTERNS = {
  farmacia: /farmacia|parafarmacia|medicinale|ricetta|ticket\s*sanitario/i,
  palestra: /palestra|a\.?s\.?d\.?|sport|abbonamento|centro\s*sportivo/i,
  asilo: /asilo|nido|retta|scuola\s*materna|infanzia/i,
  bonifico: /bonifico|ristrutturazione|bonus\s*casa|detrazione\s*fiscale/i,
  medico: /visita|specialista|ambulatorio|studio\s*medico|prestazione/i,
};

const IMPORTO_PATTERN = /(?:totale|importo|€|euro)[:\s]*(\d+[.,]\d{2})|(\d+[.,]\d{2})\s*(?:€|euro)/gi;
const DATA_PATTERN = /(\d{2})[\/\-](\d{2})[\/\-](\d{4})/g;
const CF_PATTERN = /[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]/gi;

function detectTipoSpesa(text: string): TipoSpesa {
  const upperText = text.toUpperCase();

  if (PATTERNS.farmacia.test(upperText)) return 'medicine';
  if (PATTERNS.palestra.test(upperText)) return 'palestra';
  if (PATTERNS.asilo.test(upperText)) return 'asilo';
  if (PATTERNS.bonifico.test(upperText)) return 'bonifico';
  if (PATTERNS.medico.test(upperText)) return 'medico';

  return 'altro';
}

function extractImporto(text: string): number | null {
  const matches = [...text.matchAll(IMPORTO_PATTERN)];
  if (matches.length === 0) return null;

  // Prendi l'ultimo match (solitamente il totale)
  const lastMatch = matches[matches.length - 1];
  const value = (lastMatch[1] || lastMatch[2]).replace(',', '.');
  return parseFloat(value);
}

function extractData(text: string): string | null {
  const matches = [...text.matchAll(DATA_PATTERN)];
  if (matches.length === 0) return null;

  // Prendi la data piu recente
  const dates = matches.map(m => {
    const [_, day, month, year] = m;
    return `${year}-${month}-${day}`;
  });

  return dates.sort().reverse()[0]; // Piu recente
}

// ============================================
// MAIN OCR FUNCTION
// ============================================

export async function processOCR(
  imageSource: string | HTMLCanvasElement | File,
  options?: Partial<PreProcessOptions>
): Promise<OCRResult> {
  try {
    // Initialize worker
    const worker = await Tesseract.createWorker('ita', 1, {
      logger: (m) => console.log(`[OCR Progress] ${Math.round(m.progress * 100)}%`),
    });

    // Run OCR
    const result: RecognizeResult = await worker.recognize(imageSource);
    await worker.terminate();

    const text = result.data.text;
    const confidence = result.data.confidence;

    // Check confidence threshold
    if (confidence < 40) {
      return {
        success: false,
        tipoSpesa: 'altro',
        importo: null,
        data: null,
        testoEstratto: text,
        confidence,
        motivoErrore: 'Confidenza troppo bassa - immagine probabilmente sfocata',
        suggerimentoFallback: 'Scatta una nuova foto con luce migliore e tieni il telefono fermo',
      };
    }

    // Extract fields
    const tipoSpesa = detectTipoSpesa(text);
    const importo = extractImporto(text);
    const data = extractData(text);

    // Validate extraction
    if (!importo && !data) {
      return {
        success: false,
        tipoSpesa,
        importo: null,
        data: null,
        testoEstratto: text,
        confidence,
        motivoErrore: 'Nessun importo o data riconosciuti nel testo',
        suggerimentoFallback: 'Digita manualmente importo e data dello scontrino',
      };
    }

    return {
      success: true,
      tipoSpesa,
      importo,
      data,
      testoEstratto: text,
      confidence,
    };

  } catch (error) {
    console.error('[OCR Error]:', error);
    return {
      success: false,
      tipoSpesa: 'altro',
      importo: null,
      data: null,
      testoEstratto: '',
      confidence: 0,
      motivoErrore: error instanceof Error ? error.message : 'Errore OCR sconosciuto',
      suggerimentoFallback: 'Riprova o inserisci i dati manualmente',
    };
  }
}

// ============================================
// WEB WORKER VERSION (for non-blocking UI)
// ============================================

export function createOCRWorker(): Worker {
  const workerCode = `
    importScripts('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');

    self.onmessage = async (e) => {
      try {
        const { Tesseract } = self;
        const worker = await Tesseract.createWorker('ita');

        worker.setProgress((progress) => {
          self.postMessage({ type: 'progress', data: progress });
        });

        const result = await worker.recognize(e.data);
        await worker.terminate();

        self.postMessage({ type: 'result', data: result.data });
      } catch (error) {
        self.postMessage({ type: 'error', data: error.message });
      }
    };
  `;

  const blob = new Blob([workerCode], { type: 'application/javascript' });
  return new Worker(URL.createObjectURL(blob));
}
