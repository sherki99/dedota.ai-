// ============================================
// LLM Service - DEDOTTO.ai
// Azure OpenAI fallback for OCR and Matcher
// ============================================

import { AzureOpenAI } from 'openai';
import type { TipoSpesa, LLMOCRResult, LLMMatcherResult } from '@/types';

// ============================================
// CONFIGURATION
// ============================================

const LLM_CONFIG = {
  deploymentChat: process.env.AZURE_OPENAI_DEPLOYMENT_CHAT || 'gpt-4o-mini',
  maxTokens: 200,
  temperature: 0,
};

// Lazy client initialization
let client: AzureOpenAI | null = null;

function getClient(): AzureOpenAI {
  if (!client) {
    if (!process.env.AZURE_OPENAI_API_KEY || !process.env.AZURE_API_BASE) {
      throw new Error('Azure OpenAI credentials not configured');
    }
    client = new AzureOpenAI({
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      endpoint: process.env.AZURE_API_BASE,
      apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-08-01-preview',
    });
  }
  return client;
}

// ============================================
// CHECK IF LLM IS ENABLED
// ============================================

export function isLLMEnabled(): boolean {
  return (
    process.env.LLM_ENABLED === 'true' &&
    !!process.env.AZURE_OPENAI_API_KEY &&
    !!process.env.AZURE_API_BASE
  );
}

// ============================================
// OCR FALLBACK
// ============================================

export async function ocrFallbackLLM(testoGrezzo: string): Promise<LLMOCRResult> {
  console.log('[LLM] OCR fallback starting...');

  try {
    const openai = getClient();

    const response = await openai.chat.completions.create({
      model: LLM_CONFIG.deploymentChat,
      max_tokens: LLM_CONFIG.maxTokens,
      temperature: LLM_CONFIG.temperature,
      messages: [
        {
          role: 'system',
          content: 'Sei un estrattore dati da scontrini italiani. Rispondi SOLO con JSON valido.',
        },
        {
          role: 'user',
          content: `Estrai da questo testo di scontrino:
1. tipoSpesa: una delle seguenti categorie:
   - "medicine" - farmacia, medicinali
   - "medico" - visite mediche, specialisti
   - "palestra" - sport figli 5-18 anni
   - "asilo" - asilo nido
   - "bonifico" - ristrutturazione prima casa
   - "bonifico_altro" - ristrutturazione NON prima casa
   - "veterinario" - spese veterinarie
   - "trasporti" - abbonamenti trasporto pubblico
   - "istruzione" - scuola, università
   - "donazioni" - ONLUS, beneficenza
   - "mutuo" - interessi passivi mutuo
   - "mobili" - mobili/elettrodomestici (se ristrutturazione)
   - "funebre" - spese funebri
   - "assicurazione" - polizza vita/infortuni
   - "affitto" - canone locazione abitazione
   - "badante" - colf, badante
   - "previdenza" - fondi pensione complementare
   - "altro" - non classificabile

2. importo: numero decimale (es. 200.50) - cerca TOTALE, DA PAGARE, o importo principale
3. data: formato YYYY-MM-DD

Testo scontrino:
"""
${testoGrezzo.substring(0, 1500)}
"""

Rispondi SOLO con JSON:
{"tipoSpesa": "...", "importo": ..., "data": "..."}

Se non riesci a estrarre un campo, usa null.`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from LLM');
    }

    // Parse JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const result = JSON.parse(jsonMatch[0]);

    console.log('[LLM] OCR fallback result:', result);

    return {
      tipoSpesa: (result.tipoSpesa as TipoSpesa) || 'altro',
      importo: typeof result.importo === 'number' ? result.importo : null,
      data: result.data || null,
      confidence: 85, // LLM confidence estimate
    };

  } catch (error) {
    console.error('[LLM] OCR fallback error:', error);
    return {
      tipoSpesa: 'altro',
      importo: null,
      data: null,
      confidence: 0,
    };
  }
}

// ============================================
// MATCHER FALLBACK
// ============================================

export async function matcherFallbackLLM(
  tipoSpesa: string,
  importo: number,
  testoOriginale?: string
): Promise<LLMMatcherResult> {
  console.log('[LLM] Matcher fallback starting...');

  try {
    const openai = getClient();

    const response = await openai.chat.completions.create({
      model: LLM_CONFIG.deploymentChat,
      max_tokens: LLM_CONFIG.maxTokens,
      temperature: LLM_CONFIG.temperature,
      messages: [
        {
          role: 'system',
          content: 'Sei un esperto fiscalista italiano. Calcola detrazioni IRPEF 2026. Rispondi SOLO con JSON.',
        },
        {
          role: 'user',
          content: `REGOLE IRPEF 2026 (COMPLETE):
- Medicine/sanitarie: 19% su importo OLTRE €129.11 franchigia
- Medico/visite: 19% su importo OLTRE €129.11 franchigia
- Palestra figli 5-18: 19% su max €210/figlio
- Asilo nido: 19% su max €3.325, tetto €632 detrazione
- Ristrutturazioni prima casa: 50% in 10 rate annuali (limite €96.000)
- Ristrutturazioni NON prima casa: 36% in 10 rate annuali (limite €48.000)
- Veterinario: 19% oltre €129.11, max €550 spesa
- Trasporti pubblici: 19% su max €250
- Istruzione: 19% su max €800 scuola, illimitato università
- Donazioni ONLUS: 26% su max €30.000
- Mutuo prima casa: 19% su max €4.000 interessi
- Mobili (se ristrutturazione): 50% su max €5.000 in 10 rate
- Spese funebri: 19% su max €1.550
- Assicurazione vita/infortuni: 19% su max €530
- Affitto abitazione: €150-€300 fisso in base a reddito (fino €15.493 o €30.987)
- Badante/colf: DEDUZIONE fino €1.549,37 da reddito
- Previdenza complementare: DEDUZIONE fino €5.164,57 da reddito

INPUT:
- Tipo spesa: "${tipoSpesa}"
- Importo: €${importo}
${testoOriginale ? `- Testo: "${testoOriginale.substring(0, 500)}"` : ''}

Calcola e rispondi SOLO con JSON:
{
  "detrazione": "categoria",
  "recuperabile": numero,
  "aliquota": 0.19,
  "motivo": "spiegazione breve max 50 chars",
  "flagVerifica": true/false
}

Metti flagVerifica=true se sei incerto sulla classificazione.`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from LLM');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const result = JSON.parse(jsonMatch[0]);

    console.log('[LLM] Matcher fallback result:', result);

    return {
      detrazione: result.detrazione || 'altro',
      recuperabile: typeof result.recuperabile === 'number' ? result.recuperabile : 0,
      aliquota: result.aliquota || 0,
      motivo: result.motivo || 'Classificato con AI',
      flagVerifica: result.flagVerifica ?? true,
    };

  } catch (error) {
    console.error('[LLM] Matcher fallback error:', error);
    return {
      detrazione: 'altro',
      recuperabile: 0,
      aliquota: 0,
      motivo: 'Classificazione automatica fallita',
      flagVerifica: true,
    };
  }
}

// ============================================
// CATEGORIA CLASSIFIER
// ============================================

export async function classifySpesaLLM(
  testo: string
): Promise<{ categoria: TipoSpesa; confidence: number }> {
  console.log('[LLM] Classifying spesa...');

  try {
    const openai = getClient();

    const response = await openai.chat.completions.create({
      model: LLM_CONFIG.deploymentChat,
      max_tokens: 20,
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: `Classifica questa spesa italiana in UNA categoria:
medicine, medico, palestra, asilo, bonifico, bonifico_altro, veterinario, trasporti, istruzione, donazioni, mutuo, mobili, funebre, assicurazione, affitto, badante, previdenza, altro

Testo: "${testo.substring(0, 500)}"

Rispondi con UNA sola parola: la categoria.`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content?.trim().toLowerCase();
    const validCategories: TipoSpesa[] = [
      'medicine', 'medico', 'palestra', 'asilo', 'bonifico', 'bonifico_altro',
      'veterinario', 'trasporti', 'istruzione', 'donazioni', 'mutuo',
      'mobili', 'funebre', 'assicurazione', 'affitto', 'badante', 'previdenza', 'altro'
    ];

    const categoria = validCategories.includes(content as TipoSpesa)
      ? (content as TipoSpesa)
      : 'altro';

    console.log(`[LLM] Classified as: ${categoria}`);

    return {
      categoria,
      confidence: categoria !== 'altro' ? 90 : 50,
    };

  } catch (error) {
    console.error('[LLM] Classification error:', error);
    return { categoria: 'altro', confidence: 0 };
  }
}

// ============================================
// ANONYMIZATION (Privacy)
// ============================================

export function anonymizeText(text: string): string {
  let anonymized = text;

  // Remove codice fiscale
  anonymized = anonymized.replace(
    /[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]/gi,
    '[CF_REMOVED]'
  );

  // Remove phone numbers (10+ digits)
  anonymized = anonymized.replace(/\d{10,}/g, '[PHONE_REMOVED]');

  // Remove email addresses
  anonymized = anonymized.replace(
    /[\w.-]+@[\w.-]+\.\w+/gi,
    '[EMAIL_REMOVED]'
  );

  // Remove IBAN
  anonymized = anonymized.replace(
    /IT\d{2}[A-Z]\d{22}/gi,
    '[IBAN_REMOVED]'
  );

  // Remove credit card numbers (16 digits with optional spaces/dashes)
  anonymized = anonymized.replace(
    /\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}/g,
    '[CARD_REMOVED]'
  );

  return anonymized;
}
