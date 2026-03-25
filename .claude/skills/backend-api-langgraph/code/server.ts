/**
 * DEDOTTO.ai - Backend API Server
 * Express + LangGraph Workflow
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { z } from 'zod';
import Tesseract from 'tesseract.js';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import sharp from 'sharp';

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

interface WorkflowState {
  imageBase64: string;
  annoFiscale: number;
  textOcr: string;
  ocrConfidence: number;
  tipoSpesaDetected: string;
  importoDetected: number | null;
  dataDetected: string | null;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  pdfBase64: string;
  errors: string[];
  startTime: number;
  currentNode: string;
}

// ============================================
// CONFIGURATION
// ============================================

const PORT = process.env.PORT || 3001;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

// ============================================
// VALIDATION SCHEMAS
// ============================================

const AnalyzeRequestSchema = z.object({
  base64: z.string().min(100, 'Base64 image required'),
  userId: z.string().optional(),
  annoFiscale: z.number().default(2026),
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

function log(level: 'info' | 'warn' | 'error', message: string, data?: object) {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  console.log(`${prefix} ${message}`, data ? JSON.stringify(data) : '');
}

// ============================================
// IMAGE PREPROCESSING
// ============================================

async function preprocessImage(base64: string): Promise<Buffer> {
  const buffer = Buffer.from(base64, 'base64');

  return sharp(buffer)
    .resize(1024, null, { withoutEnlargement: true })
    .grayscale()
    .normalize()
    .sharpen()
    .png()
    .toBuffer();
}

// ============================================
// OCR FUNCTIONS
// ============================================

const TIPO_PATTERNS: Record<string, RegExp> = {
  medicine: /farmacia|parafarmacia|medicinale|ricetta|ticket\s*sanitario/i,
  palestra: /palestra|a\.?s\.?d\.?|sport|abbonamento|centro\s*sportivo/i,
  asilo: /asilo|nido|retta|scuola\s*materna|infanzia/i,
  ristrutturazione: /bonifico|ristrutturazione|bonus\s*casa|detrazione\s*fiscale/i,
  veterinario: /veterinar|animale|clinica\s*vet/i,
  trasporti: /trasport|abbonamento|atm|trenitalia/i,
};

function detectTipoSpesa(text: string): string {
  for (const [tipo, pattern] of Object.entries(TIPO_PATTERNS)) {
    if (pattern.test(text)) return tipo;
  }
  return 'altro';
}

function extractImporto(text: string): number | null {
  const patterns = [
    /totale[:\s]*€?\s*(\d+[.,]\d{2})/i,
    /importo[:\s]*€?\s*(\d+[.,]\d{2})/i,
    /€\s*(\d+[.,]\d{2})/,
    /(\d+[.,]\d{2})\s*€/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return parseFloat(match[1].replace(',', '.'));
    }
  }
  return null;
}

function extractData(text: string): string | null {
  const pattern = /(\d{2})[\/\-](\d{2})[\/\-](\d{4})/;
  const match = text.match(pattern);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }
  return null;
}

// ============================================
// MATCHER FUNCTIONS
// ============================================

function matchDetrazione(input: {
  tipoSpesa: string;
  importo: number;
  data: string | null;
}): Detrazione {
  const { tipoSpesa, importo } = input;

  switch (tipoSpesa) {
    case 'medicine':
    case 'medico': {
      const franchigia = 129.11;
      const aliquota = 0.19;
      const base = Math.max(0, importo - franchigia);
      const recuperabile = Math.round(base * aliquota * 100) / 100;

      return {
        detrazione: 'medicine',
        importoSpeso: importo,
        recuperabile,
        aliquotaApplicata: aliquota,
        franchigiaApplicata: franchigia,
        motivo: recuperabile > 0
          ? `19% su ${base.toFixed(2)}€ (dopo franchigia ${franchigia}€)`
          : `Importo sotto franchigia ${franchigia}€`,
        flagVerifica: false,
        note: 'Quadro E, righi E1-E5',
      };
    }

    case 'palestra': {
      const limite = 210;
      const aliquota = 0.19;
      const base = Math.min(importo, limite);
      const recuperabile = Math.round(base * aliquota * 100) / 100;

      return {
        detrazione: 'palestra',
        importoSpeso: importo,
        recuperabile,
        aliquotaApplicata: aliquota,
        franchigiaApplicata: 0,
        motivo: importo > limite
          ? `19% su limite ${limite}€`
          : `19% su ${importo}€`,
        flagVerifica: false,
        note: 'Quadro E, rigo E8 cod.16 - Figli 5-18 anni',
      };
    }

    case 'asilo': {
      const limite = 3325;
      const maxDetrazione = 632;
      const aliquota = 0.19;
      const base = Math.min(importo, limite);
      const recuperabile = Math.min(
        Math.round(base * aliquota * 100) / 100,
        maxDetrazione
      );

      return {
        detrazione: 'asilo',
        importoSpeso: importo,
        recuperabile,
        aliquotaApplicata: aliquota,
        franchigiaApplicata: 0,
        motivo: `19% su ${base}€ (max ${maxDetrazione}€)`,
        flagVerifica: false,
        note: 'Quadro E, rigo E8 cod.33 - Fino 3.600€ con ISEE basso',
      };
    }

    case 'ristrutturazione': {
      const limite = 96000;
      const aliquota = 0.50;
      const anni = 10;
      const base = Math.min(importo, limite);
      const totale = base * aliquota;
      const recuperabile = Math.round((totale / anni) * 100) / 100;

      return {
        detrazione: 'ristrutturazione',
        importoSpeso: importo,
        recuperabile,
        aliquotaApplicata: aliquota,
        franchigiaApplicata: 0,
        motivo: `50% in ${anni} rate = ${recuperabile}€/anno`,
        flagVerifica: importo > 10000,
        motivoFlag: importo > 10000 ? 'Verificare bonifico parlante' : undefined,
        note: 'Quadro E, righi E41-E43 - Prorogato 2026',
      };
    }

    case 'veterinario': {
      const franchigia = 129.11;
      const limite = 550;
      const aliquota = 0.19;
      const limitato = Math.min(importo, limite);
      const base = Math.max(0, limitato - franchigia);
      const recuperabile = Math.round(base * aliquota * 100) / 100;

      return {
        detrazione: 'veterinario',
        importoSpeso: importo,
        recuperabile,
        aliquotaApplicata: aliquota,
        franchigiaApplicata: franchigia,
        motivo: `19% su ${base.toFixed(2)}€ (limite ${limite}€, franchigia ${franchigia}€)`,
        flagVerifica: false,
        note: 'Quadro E, rigo E8 cod.29',
      };
    }

    default:
      return {
        detrazione: 'altro',
        importoSpeso: importo,
        recuperabile: 0,
        aliquotaApplicata: 0,
        franchigiaApplicata: 0,
        motivo: 'Categoria non riconosciuta',
        flagVerifica: true,
        motivoFlag: 'Verificare con CAF',
        note: 'Potrebbe essere detraibile',
      };
  }
}

// ============================================
// PDF GENERATION
// ============================================

async function generatePDF(detrazioni: Detrazione[]): Promise<string> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const { width, height } = page.getSize();
  let y = height - 50;

  // Header
  page.drawText('PRATICA PRONTA - DEDOTTO.ai', {
    x: 50, y, size: 20, font: fontBold, color: rgb(0.15, 0.38, 0.85),
  });

  y -= 25;
  page.drawText(`Stima Detrazioni IRPEF 2026 - ${new Date().toLocaleDateString('it-IT')}`, {
    x: 50, y, size: 11, font, color: rgb(0.4, 0.4, 0.4),
  });

  // Table
  y -= 40;
  page.drawText('RIEPILOGO DETRAZIONI', {
    x: 50, y, size: 14, font: fontBold, color: rgb(0.15, 0.38, 0.85),
  });

  y -= 25;
  let totale = 0;

  for (const d of detrazioni) {
    page.drawText(`${d.detrazione.toUpperCase()}: €${d.importoSpeso.toFixed(2)} → €${d.recuperabile.toFixed(2)} recuperabile`, {
      x: 50, y, size: 10, font,
    });
    page.drawText(d.note, {
      x: 350, y, size: 8, font, color: rgb(0.5, 0.5, 0.5),
    });
    totale += d.recuperabile;
    y -= 20;
  }

  // Total
  y -= 10;
  page.drawText(`TOTALE RECUPERABILE: €${totale.toFixed(2)}`, {
    x: 50, y, size: 14, font: fontBold, color: rgb(0.13, 0.55, 0.13),
  });

  // Disclaimer
  y -= 60;
  const disclaimer = 'DISCLAIMER: Documento informativo - NON sostituisce consulenza CAF. Calcoli indicativi 2026.';
  page.drawText(disclaimer, {
    x: 50, y, size: 8, font, color: rgb(0.5, 0.5, 0.5),
  });

  // Footer
  page.drawText('Generato da DEDOTTO.ai | dedotto.ai', {
    x: 50, y: 30, size: 8, font, color: rgb(0.6, 0.6, 0.6),
  });

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes).toString('base64');
}

// ============================================
// LANGGRAPH-STYLE WORKFLOW
// ============================================

async function runWorkflow(imageBase64: string, annoFiscale: number): Promise<WorkflowState> {
  const state: WorkflowState = {
    imageBase64,
    annoFiscale,
    textOcr: '',
    ocrConfidence: 0,
    tipoSpesaDetected: '',
    importoDetected: null,
    dataDetected: null,
    detrazioni: [],
    totaleRecuperabile: 0,
    pdfBase64: '',
    errors: [],
    startTime: Date.now(),
    currentNode: 'start',
  };

  // Node 1: OCR
  log('info', '[WORKFLOW] Starting OCR node');
  state.currentNode = 'ocr';

  try {
    const processedImage = await preprocessImage(imageBase64);
    const result = await Tesseract.recognize(processedImage, 'ita');

    state.textOcr = result.data.text;
    state.ocrConfidence = result.data.confidence;
    state.tipoSpesaDetected = detectTipoSpesa(state.textOcr);
    state.importoDetected = extractImporto(state.textOcr);
    state.dataDetected = extractData(state.textOcr);

    log('info', '[OCR] Complete', {
      confidence: state.ocrConfidence,
      tipo: state.tipoSpesaDetected,
      importo: state.importoDetected,
    });

  } catch (error) {
    state.errors.push(`OCR Error: ${(error as Error).message}`);
    log('error', '[OCR] Failed', { error: (error as Error).message });
  }

  // Node 2: Matcher
  log('info', '[WORKFLOW] Starting Matcher node');
  state.currentNode = 'matcher';

  try {
    if (state.ocrConfidence >= 40 && state.importoDetected) {
      const detrazione = matchDetrazione({
        tipoSpesa: state.tipoSpesaDetected,
        importo: state.importoDetected,
        data: state.dataDetected,
      });

      state.detrazioni = [detrazione];
      state.totaleRecuperabile = detrazione.recuperabile;

      log('info', '[MATCHER] Complete', {
        detrazioni: state.detrazioni.length,
        totale: state.totaleRecuperabile,
      });

    } else {
      state.errors.push('OCR confidence too low or no importo detected');
      log('warn', '[MATCHER] Skipped - low confidence');
    }

  } catch (error) {
    state.errors.push(`Matcher Error: ${(error as Error).message}`);
    log('error', '[MATCHER] Failed', { error: (error as Error).message });
  }

  // Node 3: PDF
  log('info', '[WORKFLOW] Starting PDF node');
  state.currentNode = 'pdf';

  try {
    if (state.detrazioni.length > 0) {
      state.pdfBase64 = await generatePDF(state.detrazioni);
      log('info', '[PDF] Complete', { size: state.pdfBase64.length });
    } else {
      log('info', '[PDF] Skipped - no detrazioni');
    }

  } catch (error) {
    state.errors.push(`PDF Error: ${(error as Error).message}`);
    log('error', '[PDF] Failed', { error: (error as Error).message });
  }

  // Node 4: End
  state.currentNode = 'complete';
  const duration = Date.now() - state.startTime;
  log('info', `[WORKFLOW] Complete in ${duration}ms`);

  return state;
}

// ============================================
// EXPRESS SERVER
// ============================================

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  log('info', `${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'dedotto-api',
    timestamp: new Date().toISOString(),
  });
});

// Main analyze endpoint
app.post('/api/analyze', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Validate request
    const parsed = AnalyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request',
        details: parsed.error.errors,
      });
    }

    const { base64, userId, annoFiscale } = parsed.data;

    // Validate base64
    try {
      Buffer.from(base64, 'base64');
    } catch {
      return res.status(400).json({
        success: false,
        error: 'Invalid base64 image',
        errorCode: 'E001',
      });
    }

    // Check size
    const sizeBytes = (base64.length * 3) / 4;
    if (sizeBytes > MAX_IMAGE_SIZE) {
      return res.status(400).json({
        success: false,
        error: 'Image too large (max 5MB)',
        errorCode: 'E002',
      });
    }

    log('info', '[API] Processing', { userId, size: Math.round(sizeBytes / 1024) + 'KB' });

    // Run workflow
    const result = await runWorkflow(base64, annoFiscale);

    // Response
    res.json({
      success: result.errors.length === 0,
      detrazioni: result.detrazioni,
      totaleRecuperabile: result.totaleRecuperabile,
      pdfBase64: result.pdfBase64 || null,
      ocrText: result.textOcr.substring(0, 500),
      ocrConfidence: result.ocrConfidence,
      errors: result.errors,
      processingTime: Date.now() - startTime,
      disclaimer: 'Calcoli indicativi IRPEF 2026 - verifica sempre con CAF o commercialista',
    });

  } catch (error) {
    log('error', '[API] Error', { error: (error as Error).message });

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      errorCode: 'E500',
      processingTime: Date.now() - startTime,
    });
  }
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  log('error', '[SERVER] Unhandled error', { error: err.message });
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  log('info', `[SERVER] DEDOTTO.ai API running on port ${PORT}`);
  log('info', `[SERVER] Endpoints: GET /health, POST /api/analyze`);
});

export default app;
