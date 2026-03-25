// ============================================
// API Route: /api/analyze-batch - DEDOTTO.ai
// Batch endpoint for multiple receipt analysis
// ============================================

import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { processOCR, needsLLMFallback } from '@/lib/ocr-service';
import { isLLMEnabled, ocrFallbackLLM, matcherFallbackLLM, anonymizeText } from '@/lib/llm-service';
import { matchDetrazione } from '@/lib/matcher-service';
import { generatePDF } from '@/lib/pdf-service';
import { analyzeRisks } from '@/lib/devils-advocate';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { getOrCreateUser } from '@/lib/auth';
import { saveScan, updateScanPdfUrl } from '@/lib/db';
import { uploadPDF } from '@/lib/storage';
import type { Detrazione, OCRResult, Warning } from '@/types';

// ============================================
// TYPES
// ============================================

interface BatchAnalyzeResponse {
  success: boolean;
  results: Array<{
    index: number;
    success: boolean;
    detrazione?: Detrazione;
    error?: string;
  }>;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  warnings?: Warning[];
  pdfBase64?: string;
  scanId?: string; // For authenticated users - use this for payment
  processingTime: number;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

// ============================================
// REQUEST VALIDATION
// ============================================

const BatchAnalyzeRequestSchema = z.object({
  images: z.array(z.string().min(100, 'Immagine troppo piccola'))
    .min(1, 'Almeno un\'immagine richiesta')
    .max(20, 'Massimo 20 immagini per richiesta'),
  annoFiscale: z.number().optional().default(2026),
});

// ============================================
// SINGLE IMAGE PROCESSOR
// ============================================

async function processSingleImage(
  imageBase64: string,
  index: number
): Promise<{ success: boolean; detrazione?: Detrazione; error?: string }> {
  try {
    // Validate base64
    try {
      Buffer.from(imageBase64, 'base64');
    } catch {
      return { success: false, error: 'Formato base64 non valido' };
    }

    // Check size (~5MB limit per image)
    const sizeBytes = (imageBase64.length * 3) / 4;
    if (sizeBytes > 5 * 1024 * 1024) {
      return { success: false, error: 'Immagine troppo grande (max 5MB)' };
    }

    console.log(`[BATCH] Processing image ${index + 1}, size: ${Math.round(sizeBytes / 1024)}KB`);

    // Step 1: OCR
    let ocrResult: OCRResult = await processOCR(imageBase64);

    // Step 2: LLM Fallback if needed
    if (needsLLMFallback(ocrResult) && isLLMEnabled()) {
      console.log(`[BATCH] Image ${index + 1}: Using LLM fallback`);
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
      }
    }

    // Step 3: Match detrazione
    if (!ocrResult.success || ocrResult.importo === null) {
      return {
        success: false,
        error: ocrResult.motivoErrore || 'Impossibile leggere lo scontrino',
      };
    }

    let detrazione = matchDetrazione({
      tipoSpesa: ocrResult.tipoSpesa,
      importo: ocrResult.importo,
      data: ocrResult.data,
      testoOriginale: ocrResult.testoEstratto,
    });

    // Try LLM matcher for "altro" category
    if (detrazione.detrazione === 'altro' && isLLMEnabled()) {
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

    return { success: true, detrazione };

  } catch (error) {
    console.error(`[BATCH] Error processing image ${index + 1}:`, error);
    return {
      success: false,
      error: `Errore elaborazione: ${(error as Error).message}`,
    };
  }
}

// ============================================
// MAIN HANDLER
// ============================================

export async function POST(request: NextRequest): Promise<NextResponse<BatchAnalyzeResponse>> {
  const startTime = Date.now();
  console.log('[API] /api/analyze-batch - Request received');

  try {
    // Parse request body
    const body = await request.json();

    // Validate request
    const parseResult = BatchAnalyzeRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json({
        success: false,
        results: [],
        detrazioni: [],
        totaleRecuperabile: 0,
        processingTime: Date.now() - startTime,
        summary: { total: 0, successful: 0, failed: 0 },
      }, { status: 400 });
    }

    const { images } = parseResult.data;
    console.log(`[BATCH] Processing ${images.length} images...`);

    // Process all images (could be parallelized, but sequential for stability)
    const results: BatchAnalyzeResponse['results'] = [];
    const detrazioni: Detrazione[] = [];

    for (let i = 0; i < images.length; i++) {
      const result = await processSingleImage(images[i], i);

      results.push({
        index: i,
        success: result.success,
        detrazione: result.detrazione,
        error: result.error,
      });

      if (result.success && result.detrazione) {
        detrazioni.push(result.detrazione);
      }
    }

    // Calculate totals
    const totaleRecuperabile = detrazioni.reduce((sum, d) => sum + d.recuperabile, 0);
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    console.log(`[BATCH] Completed: ${successful} success, ${failed} failed`);

    // Check if user is authenticated
    let userId: string | null = null;
    let scanId: string | undefined;

    try {
      const supabase = await createServerSupabaseClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Get or create database user
        const dbUser = await getOrCreateUser(user);
        userId = dbUser.id;
        console.log(`[BATCH] Authenticated user: ${dbUser.email}`);
      }
    } catch (authError) {
      console.log('[BATCH] User not authenticated, continuing without save');
    }

    // Run Devils Advocate analysis
    let warnings: Warning[] = [];
    if (detrazioni.length > 0) {
      console.log('[BATCH] Running Devils Advocate analysis...');
      warnings = analyzeRisks(detrazioni);
      console.log(`[BATCH] Devils Advocate found ${warnings.length} warnings`);
    }

    // Generate combined PDF
    let pdfBase64: string | undefined;

    if (detrazioni.length > 0 && totaleRecuperabile > 0) {
      console.log('[BATCH] Generating combined PDF...');
      const pdfResult = await generatePDF(detrazioni, { warnings });
      if (pdfResult.success) {
        pdfBase64 = pdfResult.base64;
      } else {
        console.error('[BATCH] PDF generation failed:', pdfResult.error);
      }
    }

    // Save scan to database if user is authenticated
    if (userId && detrazioni.length > 0) {
      try {
        const scan = await saveScan({
          userId,
          detrazioni,
          totaleRecuperabile: Math.round(totaleRecuperabile * 100) / 100,
        });
        scanId = scan.id;
        console.log(`[BATCH] Scan saved: ${scan.id}`);

        // Upload PDF to storage if available
        if (pdfBase64) {
          try {
            const pdfUrl = await uploadPDF(scan.id, pdfBase64);
            await updateScanPdfUrl(scan.id, pdfUrl);
            console.log(`[BATCH] PDF uploaded: ${pdfUrl}`);
          } catch (uploadError) {
            console.error('[BATCH] PDF upload failed:', uploadError);
            // Continue - scan is saved, PDF can be regenerated
          }
        }
      } catch (saveError) {
        console.error('[BATCH] Failed to save scan:', saveError);
        // Continue - user can still get the PDF in response
      }
    }

    const processingTime = Date.now() - startTime;
    console.log(`[BATCH] Total processing time: ${processingTime}ms`);

    // For authenticated users, don't send pdfBase64 in response
    // They should use the scanId to download via /api/scan/[id]/pdf
    const responsePdfBase64 = userId ? undefined : pdfBase64;

    return NextResponse.json({
      success: successful > 0,
      results,
      detrazioni,
      totaleRecuperabile: Math.round(totaleRecuperabile * 100) / 100,
      warnings,
      pdfBase64: responsePdfBase64,
      scanId, // Will be undefined for unauthenticated users
      processingTime,
      summary: {
        total: images.length,
        successful,
        failed,
      },
    });

  } catch (error) {
    console.error('[BATCH] Error:', error);

    return NextResponse.json({
      success: false,
      results: [],
      detrazioni: [],
      totaleRecuperabile: 0,
      processingTime: Date.now() - startTime,
      summary: { total: 0, successful: 0, failed: 0 },
    }, { status: 500 });
  }
}

// ============================================
// HEALTH CHECK
// ============================================

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: 'ok',
    service: 'DEDOTTO.ai Batch API',
    maxImages: 20,
    timestamp: new Date().toISOString(),
  });
}
