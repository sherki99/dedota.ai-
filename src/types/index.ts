// ============================================
// DEDOTTO.ai - TypeScript Types
// ============================================

// OCR Types
export type TipoSpesa =
  | 'medicine'
  | 'palestra'
  | 'asilo'
  | 'bonifico'
  | 'bonifico_altro'    // Ristrutturazione non prima casa
  | 'medico'
  | 'veterinario'
  | 'trasporti'
  | 'istruzione'
  | 'donazioni'
  | 'mutuo'
  | 'mobili'            // Bonus Mobili 50%
  | 'funebre'           // Spese funebri 19%
  | 'assicurazione'     // Assicurazione vita/infortuni 19%
  | 'affitto'           // Affitto abitazione principale
  | 'badante'           // Spese badanti/colf
  | 'previdenza'        // Previdenza complementare
  | 'altro';

export interface OCRResult {
  success: boolean;
  tipoSpesa: TipoSpesa;
  importo: number | null;
  data: string | null;
  testoEstratto: string;
  confidence: number;
  source?: 'tesseract' | 'llm_fallback';
  motivoErrore?: string;
  suggerimentoFallback?: string;
}

// Matcher Types
export interface Detrazione {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  aliquotaApplicata: number;
  franchigiaApplicata: number;
  limiteApplicato?: number;
  motivo: string;
  flagVerifica: boolean;
  motivoFlag?: string;
  note: string;
}

// API Types
export interface AnalyzeRequest {
  image: string; // base64
  annoFiscale?: number;
}

// Warning Types (Devils Advocate)
export type TipoWarning =
  | 'soglia_reddito'
  | 'capienza'
  | 'duplicato'
  | 'importo_anomalo'
  | 'documenti_mancanti'
  | 'verifica_caf';

export type SeveritaWarning = 'info' | 'warning' | 'error';

export interface Warning {
  id: string;
  tipo: TipoWarning;
  severita: SeveritaWarning;
  titolo: string;
  messaggio: string;
  suggerimento: string;
  detrazioneId?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  warnings?: Warning[];
  pdfBase64?: string;
  error?: string;
  processingTime?: number;
}

// PDF Types
export interface PDFOptions {
  nomeUtente?: string;
  codiceFiscale?: string;
  annoFiscale?: number;
  includiIstruzioni?: boolean;
}

export interface PDFResult {
  success: boolean;
  base64: string;
  filename: string;
  totaleRecuperabile: number;
  numeroPagine: number;
  error?: string;
}

// LLM Types
export interface LLMOCRResult {
  tipoSpesa: TipoSpesa;
  importo: number | null;
  data: string | null;
  confidence: number;
}

export interface LLMMatcherResult {
  detrazione: string;
  recuperabile: number;
  aliquota: number;
  motivo: string;
  flagVerifica: boolean;
}
