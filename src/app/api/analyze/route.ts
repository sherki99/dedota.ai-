// ============================================
// API Route: /api/analyze - DEDOTTO.ai
// Main endpoint for receipt analysis
// ============================================

import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { processOCR, needsLLMFallback } from '@/lib/ocr-service';
import { isLLMEnabled, ocrFallbackLLM, matcherFallbackLLM, anonymizeText } from '@/lib/llm-service';
import { matchDetrazione } from '@/lib/matcher-service';
import { generatePDF } from '@/lib/pdf-service';
import { analyzeRisks } from '@/lib/devils-advocate';
import type { AnalyzeResponse, Detrazione, Warning } from '@/types';

// ============================================
// REQUEST VALIDATION
// ============================================

const AnalyzeRequestSchema = z.object({
  image: z.string().min(100, 'Immagine troppo piccola'),
  annoFiscale: z.number().optional().default(2026),
});

// ============================================
// MAIN HANDLER
// ============================================

export async function POST(request: NextRequest): Promise<NextResponse<AnalyzeResponse>> {
  const startTime = Date.now();
  console.log('[API] /api/analyze - Request received');

  try {
    // Parse request body
    const body = await request.json();

    // Validate request
    const parseResult = AnalyzeRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json({
        success: false,
        detrazioni: [],
        totaleRecuperabile: 0,
        error: parseResult.error.errors[0]?.message || 'Richiesta non valida',
      }, { status: 400 });
    }

    const { image: imageBase64 } = parseResult.data;

    // Validate base64
    try {
      Buffer.from(imageBase64, 'base64');
    } catch {
      return NextResponse.json({
        success: false,
        detrazioni: [],
        totaleRecuperabile: 0,
        error: 'Formato immagine non valido (base64 richiesto)',
      }, { status: 400 });
    }

    // Check size (~5MB limit)
    const sizeBytes = (imageBase64.length * 3) / 4;
    if (sizeBytes > 5 * 1024 * 1024) {
      return NextResponse.json({
        success: false,
        detrazioni: [],
        totaleRecuperabile: 0,
        error: 'Immagine troppo grande (max 5MB)',
      }, { status: 400 });
    }

    console.log(`[API] Image size: ${Math.round(sizeBytes / 1024)}KB`);

    // ========== STEP 1: OCR ==========
    console.log('[API] Step 1: Running OCR...');
    let ocrResult = await processOCR(imageBase64);

    // ========== STEP 2: LLM FALLBACK (if needed) ==========
    if (needsLLMFallback(ocrResult) && isLLMEnabled()) {
      console.log('[API] Step 2: OCR needs improvement, trying LLM fallback...');

      const anonymizedText = anonymizeText(ocrResult.testoEstratto);
      const llmResult = await ocrFallbackLLM(anonymizedText);

      if (llmResult.importo !== null) {
        ocrResult = {
          ...ocrResult,
          success: true,
          tipoSpesa: llmResult.tipoSpesa,
          importo: llmResult.importo,
          data: llmResult.data || ocrResult.data,
          confidence: llmResult.confidence,
          source: 'llm_fallback',
        };
        console.log('[API] LLM fallback successful');
      }
    }

    // ========== STEP 3: MATCH DETRAZIONI ==========
    console.log('[API] Step 3: Matching detrazioni...');

    let detrazioni: Detrazione[] = [];
    let totaleRecuperabile = 0;

    if (ocrResult.success && ocrResult.importo !== null) {
      // Try rule-based matcher first
      let detrazione = matchDetrazione({
        tipoSpesa: ocrResult.tipoSpesa,
        importo: ocrResult.importo,
        data: ocrResult.data,
        testoOriginale: ocrResult.testoEstratto,
      });

      // If categoria is "altro" and LLM is enabled, try LLM matcher
      if (detrazione.detrazione === 'altro' && isLLMEnabled()) {
        console.log('[API] Categoria unknown, trying LLM matcher...');

        const llmMatch = await matcherFallbackLLM(
          ocrResult.tipoSpesa,
          ocrResult.importo,
          ocrResult.testoEstratto
        );

        if (llmMatch.recuperabile > 0) {
          detrazione = {
            ...detrazione,
            detrazione: llmMatch.detrazione,
            recuperabile: llmMatch.recuperabile,
            aliquotaApplicata: llmMatch.aliquota,
            motivo: llmMatch.motivo,
            flagVerifica: llmMatch.flagVerifica,
            note: 'Classificato con AI - verifica consigliata',
          };
        }
      }

      detrazioni = [detrazione];
      totaleRecuperabile = detrazione.recuperabile;
    } else {
      // OCR failed completely
      return NextResponse.json({
        success: false,
        detrazioni: [],
        totaleRecuperabile: 0,
        error: ocrResult.motivoErrore || 'Impossibile leggere lo scontrino',
        processingTime: Date.now() - startTime,
      });
    }

    // ========== STEP 4: DEVILS ADVOCATE ANALYSIS ==========
    console.log('[API] Step 4: Running Devils Advocate analysis...');

    let warnings: Warning[] = [];
    if (detrazioni.length > 0) {
      warnings = analyzeRisks(detrazioni);
      console.log(`[API] Devils Advocate found ${warnings.length} warnings`);
    }

    // ========== STEP 5: GENERATE PDF ==========
    console.log('[API] Step 5: Generating PDF...');

    let pdfBase64: string | undefined;

    if (detrazioni.length > 0 && totaleRecuperabile > 0) {
      // Pass warnings to PDF generator for "Avvertenze" section
      const pdfResult = await generatePDF(detrazioni, { warnings });
      if (pdfResult.success) {
        pdfBase64 = pdfResult.base64;
      } else {
        console.error('[API] PDF generation failed:', pdfResult.error);
      }
    }

    // ========== RESPONSE ==========
    const processingTime = Date.now() - startTime;
    console.log(`[API] Completed in ${processingTime}ms`);

    return NextResponse.json({
      success: true,
      detrazioni,
      totaleRecuperabile: Math.round(totaleRecuperabile * 100) / 100,
      warnings,
      pdfBase64,
      processingTime,
    });

  } catch (error) {
    console.error('[API] Error:', error);

    return NextResponse.json({
      success: false,
      detrazioni: [],
      totaleRecuperabile: 0,
      error: 'Errore interno del server',
      processingTime: Date.now() - startTime,
    }, { status: 500 });
  }
}

// ============================================
// HEALTH CHECK
// ============================================

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: 'ok',
    service: 'DEDOTTO.ai API',
    timestamp: new Date().toISOString(),
    llmEnabled: isLLMEnabled(),
  });
}
