/**
 * LLM Service - DEDOTTO.ai
 * Fallback intelligente con Azure OpenAI
 */

import { AzureOpenAI } from 'openai';

// ============================================
// AZURE OPENAI CONFIGURATION
// ============================================

const client = new AzureOpenAI({
  apiKey: process.env.AZURE_OPENAI_API_KEY,
  endpoint: process.env.AZURE_API_BASE,
  apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-08-01-preview',
});

const CONFIG = {
  deploymentChat: process.env.AZURE_OPENAI_DEPLOYMENT_CHAT || 'gpt-4o-mini',
  deploymentEmbedding: process.env.AZURE_OPENAI_DEPLOYMENT_EMBEDDING || 'text-embedding-3-small',
  maxTokens: 200,
  temperature: 0,
  enabled: process.env.LLM_ENABLED !== 'false', // Default enabled
  confidenceThreshold: parseFloat(process.env.LLM_CONFIDENCE_THRESHOLD || '0.8'),
};

// ============================================
// TYPES
// ============================================

export interface OCRFallbackResult {
  tipoSpesa: string;
  importo: number | null;
  data: string | null;
  confidence: number;
  source: 'azure-openai';
}

export interface MatcherFallbackResult {
  detrazione: string;
  recuperabile: number;
  aliquota: number;
  motivo: string;
  flagVerifica: boolean;
}

export interface ClassifyResult {
  categoria: string;
  confidence: number;
}

// ============================================
// ANONYMIZATION
// ============================================

/**
 * Rimuove dati sensibili prima di inviare a LLM
 */
export function anonymizeText(text: string): string {
  let cleaned = text;

  // Codice Fiscale italiano
  cleaned = cleaned.replace(
    /[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]/gi,
    '[CF]'
  );

  // Partita IVA
  cleaned = cleaned.replace(
    /P\.?\s*IVA[:\s]*\d{11}/gi,
    'P.IVA [REMOVED]'
  );

  // IBAN
  cleaned = cleaned.replace(
    /IT\d{2}[A-Z0-9]{23}/gi,
    '[IBAN]'
  );

  // Numeri telefono
  cleaned = cleaned.replace(
    /(\+39)?\s*\d{2,4}[\s.-]?\d{6,8}/g,
    '[TEL]'
  );

  // Email
  cleaned = cleaned.replace(
    /[\w.-]+@[\w.-]+\.\w{2,}/gi,
    '[EMAIL]'
  );

  // Nomi propri dopo "Sig." o "Cliente:"
  cleaned = cleaned.replace(
    /(Sig\.?|Cliente:?)\s*[A-Z][a-z]+\s+[A-Z][a-z]+/gi,
    '$1 [NOME]'
  );

  return cleaned;
}

// ============================================
// OCR FALLBACK
// ============================================

/**
 * Usa Azure OpenAI per estrarre dati quando Tesseract fallisce
 */
export async function ocrFallbackLLM(
  testoGrezzo: string
): Promise<OCRFallbackResult> {
  if (!CONFIG.enabled) {
    return {
      tipoSpesa: 'altro',
      importo: null,
      data: null,
      confidence: 0,
      source: 'azure-openai',
    };
  }

  const anonymized = anonymizeText(testoGrezzo);

  try {
    console.log('[AZURE LLM OCR] Calling Azure OpenAI...');
    const startTime = Date.now();

    const response = await client.chat.completions.create({
      model: CONFIG.deploymentChat,
      max_tokens: CONFIG.maxTokens,
      temperature: CONFIG.temperature,
      messages: [
        {
          role: 'system',
          content: 'Sei un estrattore di dati da scontrini fiscali italiani. Rispondi SOLO con JSON valido.'
        },
        {
          role: 'user',
          content: `Dal seguente testo estratto da OCR, identifica:
1. tipoSpesa: la categoria ("medicine", "palestra", "asilo", "ristrutturazione", "veterinario", "trasporti", "altro")
2. importo: il totale in euro come numero (es. 125.50)
3. data: la data nel formato YYYY-MM-DD

Testo OCR:
"""
${anonymized}
"""

IMPORTANTE:
- Rispondi SOLO con JSON valido, nessun altro testo
- Se un campo non è identificabile, usa null
- Per importo, cerca "totale", "€", "euro"
- Per data, cerca formati DD/MM/YYYY o simili

JSON:`
        }
      ]
    });

    const elapsed = Date.now() - startTime;
    console.log(`[AZURE LLM OCR] Response in ${elapsed}ms`);

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from Azure OpenAI');
    }

    // Pulisci la risposta
    let jsonText = content.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```json?\n?/g, '').replace(/```/g, '');
    }

    const result = JSON.parse(jsonText);

    return {
      tipoSpesa: result.tipoSpesa || 'altro',
      importo: typeof result.importo === 'number' ? result.importo : null,
      data: result.data || null,
      confidence: 0.85,
      source: 'azure-openai',
    };

  } catch (error) {
    console.error('[AZURE LLM OCR] Error:', error);
    return {
      tipoSpesa: 'altro',
      importo: null,
      data: null,
      confidence: 0,
      source: 'azure-openai',
    };
  }
}

// ============================================
// CLASSIFIER
// ============================================

/**
 * Classifica una spesa in categoria fiscale
 */
export async function classifySpesaLLM(
  testo: string
): Promise<ClassifyResult> {
  if (!CONFIG.enabled) {
    return { categoria: 'altro', confidence: 0 };
  }

  const anonymized = anonymizeText(testo);

  try {
    console.log('[AZURE LLM CLASSIFY] Calling Azure OpenAI...');

    const response = await client.chat.completions.create({
      model: CONFIG.deploymentChat,
      max_tokens: 20,
      temperature: 0,
      messages: [
        {
          role: 'system',
          content: 'Sei un classificatore di spese fiscali italiane. Rispondi con UNA PAROLA sola.'
        },
        {
          role: 'user',
          content: `Classifica questa spesa in UNA sola categoria:
- medicine (farmacia, medicinali, spese sanitarie)
- palestra (sport, gym, ASD, centro sportivo)
- asilo (nido, materna, retta scolastica)
- ristrutturazione (lavori casa, bonifico edilizio)
- veterinario (spese animali)
- trasporti (abbonamento mezzi pubblici)
- altro (se non classificabile)

Testo: "${anonymized.substring(0, 200)}"

Categoria:`
        }
      ]
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response');
    }

    const categoria = content.trim().toLowerCase();
    const validCategories = [
      'medicine', 'palestra', 'asilo',
      'ristrutturazione', 'veterinario', 'trasporti', 'altro'
    ];

    return {
      categoria: validCategories.includes(categoria) ? categoria : 'altro',
      confidence: validCategories.includes(categoria) ? 0.9 : 0.5,
    };

  } catch (error) {
    console.error('[AZURE LLM CLASSIFY] Error:', error);
    return { categoria: 'altro', confidence: 0 };
  }
}

// ============================================
// MATCHER FALLBACK
// ============================================

/**
 * Calcola detrazione quando rule-based fallisce
 */
export async function matcherFallbackLLM(
  tipoSpesa: string,
  importo: number,
  testoOriginale?: string
): Promise<MatcherFallbackResult> {
  if (!CONFIG.enabled) {
    return {
      detrazione: 'altro',
      recuperabile: 0,
      aliquota: 0,
      motivo: 'LLM non abilitato',
      flagVerifica: true,
    };
  }

  try {
    console.log('[AZURE LLM MATCHER] Calling Azure OpenAI...');

    const response = await client.chat.completions.create({
      model: CONFIG.deploymentChat,
      max_tokens: CONFIG.maxTokens,
      temperature: 0,
      messages: [
        {
          role: 'system',
          content: 'Sei un esperto fiscalista italiano. Calcola le detrazioni IRPEF 2026. Rispondi SOLO con JSON valido.'
        },
        {
          role: 'user',
          content: `Calcola la detrazione IRPEF 2026.

REGOLE IRPEF 2026 (usa ESATTAMENTE queste):
1. MEDICINE/SANITARIE: 19% su importo che ECCEDE 129.11€ franchigia
   Formula: (importo - 129.11) * 0.19
   Se importo <= 129.11 → recuperabile = 0

2. PALESTRA FIGLI (5-18 anni): 19% su max 210€ per figlio
   Formula: min(importo, 210) * 0.19
   Max recuperabile: 39.90€

3. ASILO NIDO: 19% su max 3325€ spesa, tetto 632€ detrazione
   Formula: min(importo * 0.19, 632)

4. RISTRUTTURAZIONI: 50% in 10 rate annuali
   Formula: (importo * 0.50) / 10 per anno
   Limite: 96000€ spesa

5. VETERINARIO: 19% oltre 129.11€, max 550€ spesa
   Formula: (min(importo, 550) - 129.11) * 0.19

INPUT:
- Categoria suggerita: "${tipoSpesa}"
- Importo: €${importo}
${testoOriginale ? `- Contesto: "${anonymizeText(testoOriginale).substring(0, 100)}"` : ''}

Rispondi SOLO con JSON:
{
  "detrazione": "categoria_corretta",
  "recuperabile": numero_calcolato,
  "aliquota": 0.19_o_0.50,
  "motivo": "spiegazione formula usata",
  "flagVerifica": true_se_incerto
}`
        }
      ]
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response');
    }

    let jsonText = content.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```json?\n?/g, '').replace(/```/g, '');
    }

    const result = JSON.parse(jsonText);

    return {
      detrazione: result.detrazione || 'altro',
      recuperabile: Math.round((result.recuperabile || 0) * 100) / 100,
      aliquota: result.aliquota || 0.19,
      motivo: result.motivo || 'Calcolato con AI',
      flagVerifica: result.flagVerifica ?? true,
    };

  } catch (error) {
    console.error('[AZURE LLM MATCHER] Error:', error);
    return {
      detrazione: 'altro',
      recuperabile: 0,
      aliquota: 0,
      motivo: 'Errore calcolo AI - verifica manuale',
      flagVerifica: true,
    };
  }
}

// ============================================
// EMBEDDING (per future features)
// ============================================

export async function getEmbedding(text: string): Promise<number[]> {
  try {
    const response = await client.embeddings.create({
      model: CONFIG.deploymentEmbedding,
      input: text,
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error('[AZURE EMBEDDING] Error:', error);
    return [];
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function shouldUseLLM(confidence: number): boolean {
  return CONFIG.enabled && confidence < CONFIG.confidenceThreshold;
}

// Rate Limiting
const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_WINDOW = 60000; // 1 minuto
const MAX_CALLS_PER_WINDOW = 10;

export function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const key = `${userId}_${Math.floor(now / RATE_LIMIT_WINDOW)}`;

  const count = rateLimitMap.get(key) || 0;

  if (count >= MAX_CALLS_PER_WINDOW) {
    return false;
  }

  rateLimitMap.set(key, count + 1);
  return true;
}

// Health check
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await client.chat.completions.create({
      model: CONFIG.deploymentChat,
      max_tokens: 5,
      messages: [{ role: 'user', content: 'ping' }]
    });
    return !!response.choices[0]?.message?.content;
  } catch {
    return false;
  }
}

// ============================================
// EXPORT
// ============================================

export default {
  ocrFallbackLLM,
  classifySpesaLLM,
  matcherFallbackLLM,
  getEmbedding,
  anonymizeText,
  shouldUseLLM,
  checkRateLimit,
  healthCheck,
};
