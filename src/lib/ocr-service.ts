// ============================================
// OCR Service - DEDOTTO.ai
// Tesseract.js OCR with Sharp preprocessing
// ============================================

import Tesseract from 'tesseract.js';
import sharp from 'sharp';
import type { OCRResult, TipoSpesa } from '@/types';

// Configuration
const OCR_CONFIG = {
  lang: 'ita',
  confidenceThreshold: 80,
  maxWidth: 1024,
};

// ============================================
// IMAGE PREPROCESSING WITH SHARP
// ============================================

async function preprocessImage(base64: string): Promise<Buffer> {
  console.log('[OCR] Preprocessing image with Sharp...');

  const buffer = Buffer.from(base64, 'base64');

  try {
    const processed = await sharp(buffer)
      // Resize for speed (max 1024px width)
      .resize(OCR_CONFIG.maxWidth, null, { withoutEnlargement: true })
      // Convert to grayscale for better OCR
      .grayscale()
      // Normalize contrast
      .normalize()
      // Sharpen edges for text clarity
      .sharpen()
      // Output as PNG for Tesseract
      .png()
      .toBuffer();

    console.log('[OCR] Preprocessing complete');
    return processed;
  } catch (error) {
    console.warn('[OCR] Sharp preprocessing failed, using original:', error);
    return buffer;
  }
}

// ============================================
// MAIN OCR FUNCTION
// ============================================

export async function processOCR(imageBase64: string): Promise<OCRResult> {
  console.log('[OCR] Starting processing...');

  try {
    // Preprocess image with Sharp for better OCR results
    const processedImage = await preprocessImage(imageBase64);

    // Run Tesseract OCR on preprocessed image
    const result = await Tesseract.recognize(processedImage, OCR_CONFIG.lang, {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`[OCR] Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = result.data.text;
    const confidence = result.data.confidence;

    console.log(`[OCR] Completed. Confidence: ${confidence}%`);
    console.log(`[OCR] Text length: ${text.length} chars`);

    // Extract data from text
    const tipoSpesa = detectTipoSpesa(text);
    const importo = extractImporto(text);
    const data = extractData(text);

    // Determine success based on what we extracted
    const success = importo !== null && confidence >= 40;

    if (!success) {
      return {
        success: false,
        tipoSpesa: 'altro',
        importo: null,
        data: null,
        testoEstratto: text,
        confidence,
        motivoErrore: confidence < 40
          ? 'Immagine poco leggibile - confidence troppo bassa'
          : 'Importo non rilevato nel testo',
        suggerimentoFallback: 'Scatta nuova foto con luce migliore o inserisci manualmente',
      };
    }

    return {
      success: true,
      tipoSpesa,
      importo,
      data,
      testoEstratto: text,
      confidence,
      source: 'tesseract',
    };

  } catch (error) {
    console.error('[OCR] Error:', error);
    return {
      success: false,
      tipoSpesa: 'altro',
      importo: null,
      data: null,
      testoEstratto: '',
      confidence: 0,
      motivoErrore: `Errore OCR: ${(error as Error).message}`,
      suggerimentoFallback: 'Riprova o inserisci i dati manualmente',
    };
  }
}

// ============================================
// TIPO SPESA DETECTION
// ============================================

const TIPO_SPESA_PATTERNS: Record<TipoSpesa, RegExp[]> = {
  medicine: [
    /farmacia/i,
    /parafarmacia/i,
    /medicinale/i,
    /ricetta/i,
    /ticket\s*sanitario/i,
    /asl/i,
    /ssn/i,
  ],
  medico: [
    /visita\s*(medica|specialistica)?/i,
    /studio\s*medico/i,
    /ambulatorio/i,
    /specialista/i,
    /dott\.?(ore|oressa)?/i,
    /prestazione\s*sanitaria/i,
  ],
  palestra: [
    /palestra/i,
    /a\.?s\.?d\.?/i,
    /centro\s*sportivo/i,
    /abbonamento\s*(annuale|mensile)?/i,
    /iscrizione\s*sport/i,
    /fitness/i,
    /piscina/i,
  ],
  asilo: [
    /asilo\s*nido/i,
    /nido/i,
    /scuola\s*materna/i,
    /retta\s*(mensile|annuale)?/i,
    /infanzia/i,
  ],
  bonifico: [
    /bonifico/i,
    /ristrutturazione/i,
    /bonus\s*casa/i,
    /detrazione\s*edilizia/i,
    /lavori\s*edili/i,
    /riqualificazione/i,
    /prima\s*casa/i,
  ],
  bonifico_altro: [
    /seconda\s*casa/i,
    /immobile\s*non\s*principale/i,
    /box\s*auto/i,
    /cantina/i,
    /pertinenza/i,
  ],
  veterinario: [
    /veterinario/i,
    /clinica\s*vet/i,
    /animale/i,
    /cane|gatto|pet/i,
  ],
  trasporti: [
    /abbonamento\s*(bus|metro|treno)/i,
    /atm/i,
    /trenitalia/i,
    /trasporto\s*pubblico/i,
  ],
  istruzione: [
    /universit[aà]/i,
    /scuola/i,
    /liceo/i,
    /istituto\s*(tecnico|professionale)/i,
    /retta\s*(scolastica|universitaria)/i,
    /tasse\s*universitarie/i,
    /master/i,
    /corso\s*(di\s*)?(laurea|specializzazione)/i,
    /libri\s*scolastici/i,
    /iscrizione\s*(scuola|corso)/i,
  ],
  donazioni: [
    /donazione/i,
    /onlus/i,
    /ong/i,
    /associazione\s*(benefica|volontariato)/i,
    /croce\s*rossa/i,
    /medici\s*senza\s*frontiere/i,
    /unicef/i,
    /5\s*per\s*mille/i,
    /erogazione\s*liberale/i,
    /beneficenza/i,
  ],
  mutuo: [
    /mutuo/i,
    /interessi\s*passivi/i,
    /rata\s*mutuo/i,
    /finanziamento\s*casa/i,
    /banca.*mutuo/i,
  ],
  mobili: [
    /mobili/i,
    /arredamento/i,
    /elettrodomestic[oi]/i,
    /cucina\s*(componibile)?/i,
    /divano/i,
    /letto/i,
    /armadio/i,
    /lavatrice/i,
    /frigorifero/i,
    /bonus\s*mobili/i,
  ],
  funebre: [
    /funebre/i,
    /funerale/i,
    /onoranze/i,
    /sepoltura/i,
    /cremazione/i,
    /cassa\s*mortuaria/i,
    /agenzia\s*funebre/i,
  ],
  assicurazione: [
    /polizza\s*(vita|infortuni)/i,
    /assicurazione\s*(vita|infortuni)/i,
    /premio\s*assicurativo/i,
    /compagnia\s*assicurazione/i,
    /rischio\s*morte/i,
    /invalidit[aà]\s*permanente/i,
    /inail/i,
  ],
  affitto: [
    /canone\s*(di\s*)?locazione/i,
    /affitto/i,
    /contratto\s*(di\s*)?locazione/i,
    /cedolare\s*secca/i,
    /inquilino/i,
    /locatore/i,
    /agenzia\s*immobiliare.*affitto/i,
  ],
  badante: [
    /badante/i,
    /colf/i,
    /domestica/i,
    /collaborat(ore|rice)\s*domestic/i,
    /assistente\s*familiar/i,
    /aiuto\s*domestic/i,
    /inps.*domestic/i,
    /contributi\s*colf/i,
  ],
  previdenza: [
    /previdenza\s*complementare/i,
    /fondo\s*pensione/i,
    /pensione\s*integrativa/i,
    /tfr\s*a\s*fondo/i,
    /contributi?\s*(previdenziali|volontari)/i,
    /pip\s*(piano\s*individuale)?/i,
    /negoziale/i,
    /cometa|fonchim|previndai/i,
  ],
  altro: [],
};

function detectTipoSpesa(text: string): TipoSpesa {
  const normalizedText = text.toLowerCase();

  for (const [tipo, patterns] of Object.entries(TIPO_SPESA_PATTERNS)) {
    if (tipo === 'altro') continue;

    for (const pattern of patterns) {
      if (pattern.test(normalizedText)) {
        console.log(`[OCR] Detected tipoSpesa: ${tipo}`);
        return tipo as TipoSpesa;
      }
    }
  }

  console.log('[OCR] tipoSpesa not detected, defaulting to "altro"');
  return 'altro';
}

// ============================================
// IMPORTO EXTRACTION
// ============================================

function extractImporto(text: string): number | null {
  // Patterns for Italian currency formats
  const patterns = [
    // "TOTALE € 123,45" or "TOTALE: €123.45"
    /totale[:\s]*€?\s*(\d+[.,]\d{2})/i,
    // "€ 123,45" or "€123.45"
    /€\s*(\d+[.,]\d{2})/,
    // "123,45 €" or "123.45€"
    /(\d+[.,]\d{2})\s*€/,
    // "EUR 123,45" or "EUR123.45"
    /eur\s*(\d+[.,]\d{2})/i,
    // "IMPORTO 123,45"
    /importo[:\s]*(\d+[.,]\d{2})/i,
    // "DA PAGARE 123,45"
    /da\s*pagare[:\s]*€?\s*(\d+[.,]\d{2})/i,
    // Standalone amount at end of line (last resort)
    /(\d+[.,]\d{2})$/m,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      // Convert Italian format (123,45) to number (123.45)
      const importo = parseFloat(match[1].replace(',', '.'));
      if (!isNaN(importo) && importo > 0) {
        console.log(`[OCR] Extracted importo: €${importo}`);
        return importo;
      }
    }
  }

  console.log('[OCR] Importo not found');
  return null;
}

// ============================================
// DATA EXTRACTION
// ============================================

function extractData(text: string): string | null {
  // Patterns for Italian date formats
  const patterns = [
    // DD/MM/YYYY or DD-MM-YYYY
    /(\d{2})[\/\-](\d{2})[\/\-](\d{4})/,
    // DD/MM/YY or DD-MM-YY
    /(\d{2})[\/\-](\d{2})[\/\-](\d{2})/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      let [, day, month, year] = match;

      // Convert 2-digit year to 4-digit
      // For fiscal receipts, assume all 2-digit years are 2000s (20xx)
      // Exception: years 90-99 are likely 1990s for very old receipts
      if (year.length === 2) {
        const yearNum = parseInt(year);
        year = yearNum >= 90 ? `19${year}` : `20${year}`;
      }

      // Validate date
      const dateStr = `${year}-${month}-${day}`;
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        console.log(`[OCR] Extracted data: ${dateStr}`);
        return dateStr;
      }
    }
  }

  console.log('[OCR] Data not found');
  return null;
}

// ============================================
// UTILITY: Check if LLM fallback needed
// ============================================

export function needsLLMFallback(result: OCRResult): boolean {
  return (
    !result.success ||
    result.confidence < OCR_CONFIG.confidenceThreshold ||
    result.tipoSpesa === 'altro' ||
    result.importo === null
  );
}
