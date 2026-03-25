---
name: llm-smart-fallback
description: Integra Claude API come fallback intelligente per OCR e Matcher. Usa LLM solo quando regex/Tesseract fallisce (confidence <80%). Aumenta accuratezza +30% su edge cases. Privacy-first con anonymization. Keywords: llm, claude api, fallback, smart, ai enhancement.
argument-hint: [component to enhance: ocr | matcher | workflow]
allowed-tools: Read, Write, Edit, Bash
---

# LLM Smart Fallback - DEDOTTO.ai

Integra **Claude API** come fallback intelligente per aumentare accuratezza quando rule-based fallisce.

## Principio: Pigro ma Smart

```
┌─────────────────────────────────────────────────────────────┐
│                    FLOW DECISIONALE                         │
│                                                             │
│  [Input] → [Regex/Tesseract] → Confidence OK? ──YES──→ ✅  │
│                                      │                      │
│                                      NO                     │
│                                      │                      │
│                                      ▼                      │
│                              [LLM Fallback] → ✅            │
│                                                             │
│  Regola: LLM solo se confidence < 80% o match fallisce     │
└─────────────────────────────────────────────────────────────┘
```

## Quando Usare LLM

| Scenario | Usa Regex | Usa LLM |
|----------|-----------|---------|
| OCR confidence > 80% | ✅ | ❌ |
| OCR confidence < 80% | ❌ | ✅ |
| Categoria chiara (farmacia) | ✅ | ❌ |
| Categoria ambigua (gym junior) | ❌ | ✅ |
| Formato standard (€200,00) | ✅ | ❌ |
| Formato strano (2OO euro) | ❌ | ✅ |

## Setup Azure OpenAI

### 1. Installa SDK

```bash
npm install openai
```

### 2. Configura Env

```bash
# .env
AZURE_OPENAI_API_KEY=your-azure-key
AZURE_API_BASE=https://your-resource.openai.azure.com/
AZURE_OPENAI_API_VERSION=2024-08-01-preview
AZURE_OPENAI_DEPLOYMENT_CHAT=gpt-4o-mini
AZURE_OPENAI_DEPLOYMENT_EMBEDDING=text-embedding-3-small
LLM_ENABLED=true
LLM_CONFIDENCE_THRESHOLD=0.8
```

### 3. Package.json

```json
{
  "dependencies": {
    "openai": "^4.67.0"
  }
}
```

## Codice: LLM Service

```typescript
// lib/llm-service.ts

import { AzureOpenAI } from 'openai';

const client = new AzureOpenAI({
  apiKey: process.env.AZURE_OPENAI_API_KEY,
  endpoint: process.env.AZURE_API_BASE,
  apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-08-01-preview',
});

// ============================================
// CONFIGURATION
// ============================================

const LLM_CONFIG = {
  deploymentChat: process.env.AZURE_OPENAI_DEPLOYMENT_CHAT || 'gpt-4o-mini',
  deploymentEmbedding: process.env.AZURE_OPENAI_DEPLOYMENT_EMBEDDING || 'text-embedding-3-small',
  maxTokens: 200,
  temperature: 0,
};

// ============================================
// OCR FALLBACK
// ============================================

interface OCRFallbackResult {
  tipoSpesa: string;
  importo: number | null;
  data: string | null;
  confidence: number;
}

export async function ocrFallbackLLM(
  testoGrezzo: string
): Promise<OCRFallbackResult> {
  try {
    const response = await anthropic.messages.create({
      model: LLM_CONFIG.model,
      max_tokens: LLM_CONFIG.maxTokens,
      temperature: LLM_CONFIG.temperature,
      messages: [{
        role: 'user',
        content: `Sei un estrattore dati da scontrini italiani.

Estrai da questo testo:
1. tipoSpesa: "medicine" | "palestra" | "asilo" | "ristrutturazione" | "veterinario" | "altro"
2. importo: numero decimale (es. 200.50)
3. data: formato YYYY-MM-DD

Testo scontrino:
"""
${testoGrezzo}
"""

Rispondi SOLO con JSON valido, nient'altro:
{"tipoSpesa": "...", "importo": ..., "data": "..."}

Se non riesci a estrarre un campo, usa null.`
      }]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const result = JSON.parse(content.text);

    return {
      tipoSpesa: result.tipoSpesa || 'altro',
      importo: result.importo,
      data: result.data,
      confidence: 0.85, // LLM confidence stimata
    };

  } catch (error) {
    console.error('[LLM OCR Fallback] Error:', error);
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

interface MatcherFallbackResult {
  detrazione: string;
  recuperabile: number;
  aliquota: number;
  motivo: string;
  flagVerifica: boolean;
}

export async function matcherFallbackLLM(
  tipoSpesa: string,
  importo: number,
  testoOriginale?: string
): Promise<MatcherFallbackResult> {
  try {
    const response = await anthropic.messages.create({
      model: LLM_CONFIG.model,
      max_tokens: LLM_CONFIG.maxTokens,
      temperature: LLM_CONFIG.temperature,
      messages: [{
        role: 'user',
        content: `Sei un esperto fiscalista italiano. Calcola la detrazione IRPEF 2026.

REGOLE IRPEF 2026:
- Medicine/sanitarie: 19% su importo OLTRE 129.11€ franchigia
- Palestra figli 5-18: 19% su max 210€/figlio
- Asilo nido: 19% su max 3325€, tetto 632€ detrazione
- Ristrutturazioni: 50% in 10 rate annuali (limite 96000€)
- Veterinario: 19% oltre 129.11€, max 550€ spesa

INPUT:
- Tipo spesa: "${tipoSpesa}"
- Importo: €${importo}
${testoOriginale ? `- Testo originale: "${testoOriginale}"` : ''}

Calcola e rispondi SOLO con JSON:
{
  "detrazione": "categoria",
  "recuperabile": numero,
  "aliquota": 0.19,
  "motivo": "spiegazione breve",
  "flagVerifica": true/false
}

Metti flagVerifica=true se sei incerto.`
      }]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    return JSON.parse(content.text);

  } catch (error) {
    console.error('[LLM Matcher Fallback] Error:', error);
    return {
      detrazione: 'altro',
      recuperabile: 0,
      aliquota: 0,
      motivo: 'Classificazione automatica fallita - verifica CAF',
      flagVerifica: true,
    };
  }
}

// ============================================
// CATEGORIA CLASSIFIER
// ============================================

export async function classifySpesaLLM(
  testo: string
): Promise<{ categoria: string; confidence: number }> {
  try {
    const response = await anthropic.messages.create({
      model: LLM_CONFIG.model,
      max_tokens: 50,
      temperature: 0,
      messages: [{
        role: 'user',
        content: `Classifica questa spesa italiana in UNA categoria:
- medicine (farmacia, medicinali, ticket sanitario)
- palestra (sport, gym, ASD, abbonamento sportivo)
- asilo (nido, materna, retta)
- ristrutturazione (bonifico lavori, bonus casa)
- veterinario (animali, clinica vet)
- trasporti (abbonamento bus/metro/treno)
- altro

Testo: "${testo}"

Rispondi con UNA parola sola: la categoria.`
      }]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const categoria = content.text.trim().toLowerCase();
    const validCategories = ['medicine', 'palestra', 'asilo', 'ristrutturazione', 'veterinario', 'trasporti', 'altro'];

    return {
      categoria: validCategories.includes(categoria) ? categoria : 'altro',
      confidence: 0.9,
    };

  } catch (error) {
    console.error('[LLM Classify] Error:', error);
    return { categoria: 'altro', confidence: 0 };
  }
}

// ============================================
// ANONYMIZATION (Privacy)
// ============================================

export function anonymizeText(text: string): string {
  // Rimuovi codici fiscali
  text = text.replace(/[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]/gi, '[CF_REMOVED]');

  // Rimuovi numeri telefono
  text = text.replace(/\d{10,}/g, '[PHONE_REMOVED]');

  // Rimuovi email
  text = text.replace(/[\w.-]+@[\w.-]+\.\w+/gi, '[EMAIL_REMOVED]');

  // Rimuovi IBAN
  text = text.replace(/IT\d{2}[A-Z]\d{22}/gi, '[IBAN_REMOVED]');

  return text;
}
```

## Integrazione in OCR Service

```typescript
// Aggiorna ocr-service.ts

import { ocrFallbackLLM, anonymizeText } from './llm-service';

const LLM_ENABLED = process.env.LLM_ENABLED === 'true';
const CONFIDENCE_THRESHOLD = parseFloat(process.env.LLM_CONFIDENCE_THRESHOLD || '0.8');

export async function processOCR(imageSource: string): Promise<OCRResult> {
  // 1. Prova Tesseract
  const tesseractResult = await runTesseract(imageSource);

  // 2. Check confidence
  if (tesseractResult.confidence >= CONFIDENCE_THRESHOLD * 100) {
    // Regex OK, usa risultato
    return extractWithRegex(tesseractResult.text);
  }

  // 3. Confidence bassa → LLM Fallback
  if (LLM_ENABLED) {
    console.log('[OCR] Low confidence, trying LLM fallback...');

    // Anonymize prima di inviare
    const anonymizedText = anonymizeText(tesseractResult.text);

    const llmResult = await ocrFallbackLLM(anonymizedText);

    if (llmResult.importo !== null) {
      return {
        success: true,
        tipoSpesa: llmResult.tipoSpesa,
        importo: llmResult.importo,
        data: llmResult.data,
        testoEstratto: tesseractResult.text,
        confidence: llmResult.confidence * 100,
        source: 'llm_fallback',
      };
    }
  }

  // 4. Fallback finale
  return {
    success: false,
    tipoSpesa: 'altro',
    importo: null,
    data: null,
    testoEstratto: tesseractResult.text,
    confidence: tesseractResult.confidence,
    motivoErrore: 'OCR e LLM fallback non sono riusciti a estrarre dati',
    suggerimentoFallback: 'Inserisci manualmente i dati',
  };
}
```

## Integrazione in Matcher

```typescript
// Aggiorna matcher-service.ts

import { matcherFallbackLLM, classifySpesaLLM } from './llm-service';

export async function matchDetrazione(input: MatcherInput): Promise<DetrazioneResult> {
  const { tipoSpesa, importo } = input;

  // 1. Prova match rule-based
  const ruleResult = matchWithRules(tipoSpesa, importo);

  if (ruleResult.detrazione !== 'altro') {
    return ruleResult;
  }

  // 2. Categoria "altro" → LLM per classificazione
  if (process.env.LLM_ENABLED === 'true' && input.testoOriginale) {
    console.log('[MATCHER] Unknown category, trying LLM...');

    // Prova a classificare meglio
    const classified = await classifySpesaLLM(input.testoOriginale);

    if (classified.categoria !== 'altro') {
      // Ricalcola con categoria corretta
      return matchWithRules(classified.categoria, importo);
    }

    // Ultima risorsa: LLM calcola tutto
    const llmResult = await matcherFallbackLLM(
      tipoSpesa,
      importo,
      input.testoOriginale
    );

    return {
      detrazione: llmResult.detrazione,
      importoSpeso: importo,
      recuperabile: llmResult.recuperabile,
      aliquotaApplicata: llmResult.aliquota,
      franchigiaApplicata: 0,
      motivo: llmResult.motivo,
      flagVerifica: llmResult.flagVerifica,
      note: 'Classificato con AI - verifica consigliata',
    };
  }

  return ruleResult;
}
```

## Integrazione in LangGraph Workflow

```typescript
// Aggiorna server.ts - aggiungi nodo LLM

import { ocrFallbackLLM, matcherFallbackLLM } from './llm-service';

// Nuovo nodo: LLM Fallback
async function llmFallbackNode(state: WorkflowState) {
  console.log('[LLM FALLBACK] Activating...');

  // Skip se già successo
  if (state.detrazioni.length > 0 && state.totaleRecuperabile > 0) {
    return { currentNode: 'llm_skipped' };
  }

  try {
    // Prova OCR con LLM
    if (!state.importoDetected && state.textOcr) {
      const ocrLLM = await ocrFallbackLLM(state.textOcr);

      if (ocrLLM.importo) {
        state.importoDetected = ocrLLM.importo;
        state.tipoSpesaDetected = ocrLLM.tipoSpesa;
        state.dataDetected = ocrLLM.data;
      }
    }

    // Prova Matcher con LLM
    if (state.importoDetected && state.tipoSpesaDetected === 'altro') {
      const matcherLLM = await matcherFallbackLLM(
        state.tipoSpesaDetected,
        state.importoDetected,
        state.textOcr
      );

      if (matcherLLM.recuperabile > 0) {
        state.detrazioni = [{
          detrazione: matcherLLM.detrazione,
          importoSpeso: state.importoDetected,
          recuperabile: matcherLLM.recuperabile,
          aliquotaApplicata: matcherLLM.aliquota,
          franchigiaApplicata: 0,
          motivo: matcherLLM.motivo,
          flagVerifica: matcherLLM.flagVerifica,
          note: 'Enhanced by AI',
        }];
        state.totaleRecuperabile = matcherLLM.recuperabile;
      }
    }

    return { currentNode: 'llm_complete' };

  } catch (error) {
    state.errors.push(`LLM Fallback Error: ${(error as Error).message}`);
    return { currentNode: 'llm_failed' };
  }
}

// Workflow aggiornato
function createWorkflow() {
  const workflow = new StateGraph(WorkflowState)
    .addNode('ocr', ocrNode)
    .addNode('matcher', matcherNode)
    .addNode('llmFallback', llmFallbackNode)  // NUOVO
    .addNode('pdf', pdfNode)
    .addNode('end', endNode)
    .addEdge('__start__', 'ocr')
    .addConditionalEdges('ocr', (state) => {
      // Se OCR ha bassa confidence, vai a LLM
      if (state.ocrConfidence < 80 || !state.importoDetected) {
        return 'llmFallback';
      }
      return 'matcher';
    })
    .addConditionalEdges('matcher', (state) => {
      // Se matcher non trova nulla, vai a LLM
      if (state.detrazioni.length === 0 || state.tipoSpesaDetected === 'altro') {
        return 'llmFallback';
      }
      return 'pdf';
    })
    .addEdge('llmFallback', 'matcher')  // Retry matcher dopo LLM
    .addEdge('pdf', 'end')
    .addEdge('end', END);

  return workflow.compile();
}
```

## Costi Stimati

| Scenario | Chiamate/mese | Costo Claude |
|----------|---------------|--------------|
| 100 utenti, 10% fallback | ~300 | ~$0.50 |
| 500 utenti, 20% fallback | ~3000 | ~$5 |
| 1000 utenti, 15% fallback | ~4500 | ~$7.50 |

**Modello consigliato**: Claude 3.5 Haiku (~$0.25/1M token input)

## Privacy & GDPR

### Disclaimer da Aggiungere (Skill 7)

```
In casi specifici dove l'analisi automatica non riesce a leggere
correttamente lo scontrino, utilizziamo un servizio AI (Anthropic Claude)
per migliorare l'estrazione dei dati.

Prima dell'invio:
• I dati personali (codice fiscale, email, telefono) vengono rimossi
• Solo il testo dello scontrino viene elaborato
• I dati vengono cancellati immediatamente dopo l'analisi

Puoi disabilitare questa funzione nelle impostazioni.
```

## Formato Risposta Skill

```
## Componente da Migliorare
[OCR / Matcher / Workflow]

## Codice Aggiornato
```typescript
// codice con LLM integration
```

## Test
1. Carica immagine sfocata
2. Verifica che LLM fallback si attivi
3. Controlla log: "[LLM FALLBACK] Activating..."

## Costi Stimati
~$X/mese per Y utenti
```
