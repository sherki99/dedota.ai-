# DEDOTTO.ai - System Architecture Document

> **Purpose**: Complete technical specification for LLM code review and evaluation.
> **Version**: 1.0.0 | **Date**: January 2026

---

## 1. PROJECT OVERVIEW

### 1.1 Business Goal
DEDOTTO.ai is a PWA that helps Italian taxpayers (target: Milan, 25-45yo) recover forgotten IRPEF tax deductions by analyzing receipts via OCR and generating a "Pratica Pronta" PDF to bring to their CAF (tax assistance center).

### 1.2 Problem Statement
- **Pain Point**: Italians lose an average of €230-276/year in forgotten deductions (Istat 2025)
- **Solution**: Scan receipt → Get deduction estimate → Download PDF for CAF in <5 seconds

### 1.3 Core Constraints
- **Privacy-first**: No permanent data storage, GDPR compliant
- **Offline-capable**: PWA with service worker
- **No fiscal advice**: Tool is informational only, does NOT replace CAF/commercialista
- **Italian-only**: All text, OCR, and business logic in Italian

---

## 2. TECHNICAL STACK

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | Next.js App Router | 14.2+ | Full-stack React framework |
| Language | TypeScript | 5.4+ | Strict mode enabled |
| Styling | TailwindCSS | 3.4+ | Utility-first CSS |
| OCR | Tesseract.js | 5.1+ | Client-side text extraction |
| Image Processing | Sharp | 0.33+ | Server-side preprocessing |
| LLM Fallback | Azure OpenAI (gpt-4o-mini) | - | Low-confidence OCR recovery |
| PDF Generation | pdf-lib | 1.17+ | Server-side PDF creation |
| Validation | Zod | 3.22+ | Runtime type validation |
| Runtime | Node.js | 20.11+ | Server runtime |

---

## 3. DIRECTORY STRUCTURE

```
DEDOTTO.ai/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── analyze/
│   │   │       └── route.ts      # Main API endpoint
│   │   ├── offline/
│   │   │   └── page.tsx          # PWA offline fallback
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Test page (temporary)
│   │   └── globals.css           # Global styles
│   ├── lib/
│   │   ├── ocr-service.ts        # Tesseract + Sharp OCR
│   │   ├── llm-service.ts        # Azure OpenAI fallback
│   │   ├── matcher-service.ts    # IRPEF deduction calculator
│   │   ├── pdf-service.ts        # PDF generation
│   │   └── disclaimers.ts        # Legal texts for UI
│   └── types/
│       └── index.ts              # TypeScript interfaces
├── public/
│   ├── manifest.json             # PWA manifest
│   └── sw.js                     # Service worker
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── .env.example
```

---

## 4. DATA FLOW ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                         │
├─────────────────────────────────────────────────────────────────┤
│  1. User uploads receipt image                                   │
│  2. Image converted to base64                                    │
│  3. POST /api/analyze { image: base64 }                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API ROUTE (/api/analyze)                      │
├─────────────────────────────────────────────────────────────────┤
│  1. Zod validation of request body                               │
│  2. Call OCR Service                                             │
│  3. If confidence < 80% → Call LLM Fallback                     │
│  4. Call Matcher Service with OCR result                         │
│  5. If tipoSpesa === 'altro' → Call LLM Classifier              │
│  6. Generate PDF with deductions                                 │
│  7. Return JSON response + PDF base64                            │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  OCR SERVICE  │    │ MATCHER SVC   │    │  PDF SERVICE  │
├───────────────┤    ├───────────────┤    ├───────────────┤
│ Sharp preproc │    │ IRPEF 2026    │    │ pdf-lib       │
│ Tesseract.js  │    │ rules engine  │    │ "Pratica      │
│ Italian lang  │    │ + LLM hybrid  │    │  Pronta"      │
└───────────────┘    └───────────────┘    └───────────────┘
        │
        ▼ (if confidence < 80%)
┌───────────────┐
│  LLM SERVICE  │
├───────────────┤
│ Azure OpenAI  │
│ gpt-4o-mini   │
│ Anonymization │
└───────────────┘
```

---

## 5. SERVICE SPECIFICATIONS

### 5.1 OCR Service (`src/lib/ocr-service.ts`)

**Purpose**: Extract text from receipt images using Tesseract.js with Sharp preprocessing.

**Functions**:
| Function | Input | Output | Description |
|----------|-------|--------|-------------|
| `processOCR(imageBase64)` | string (base64) | `OCRResult` | Main OCR pipeline |
| `preprocessImage(base64)` | string (base64) | Buffer | Sharp preprocessing |
| `detectTipoSpesa(text)` | string | `TipoSpesa` | Classify expense type |
| `extractImporto(text)` | string | number \| null | Extract amount |
| `extractData(text)` | string | string \| null | Extract date |
| `needsLLMFallback(result)` | `OCRResult` | boolean | Check if LLM needed |

**Preprocessing Pipeline**:
```
Input Image → Resize (max 1024px) → Grayscale → Normalize → Sharpen → PNG
```

**Tipo Spesa Detection Patterns**:
| Category | Keywords |
|----------|----------|
| medicine | farmacia, parafarmacia, medicinale, ricetta, ticket sanitario, asl, ssn |
| medico | visita, studio medico, ambulatorio, specialista, dott., prestazione sanitaria |
| palestra | palestra, a.s.d., centro sportivo, abbonamento, fitness, piscina |
| asilo | asilo nido, scuola materna, retta, infanzia |
| bonifico | bonifico, ristrutturazione, bonus casa, lavori edili |
| veterinario | veterinario, clinica vet, animale, cane, gatto |
| trasporti | abbonamento bus/metro/treno, atm, trenitalia |

**Amount Extraction Patterns** (priority order):
1. `TOTALE € 123,45`
2. `€ 123,45` or `€123.45`
3. `123,45 €`
4. `EUR 123,45`
5. `IMPORTO 123,45`
6. `DA PAGARE 123,45`
7. Standalone `123,45` at end of line

---

### 5.2 LLM Service (`src/lib/llm-service.ts`)

**Purpose**: Provide intelligent fallback when OCR/Matcher fails or has low confidence.

**Environment Variables**:
```
AZURE_OPENAI_API_KEY=xxx
AZURE_OPENAI_ENDPOINT=https://xxx.openai.azure.com
AZURE_OPENAI_DEPLOYMENT=gpt-4o-mini
```

**Functions**:
| Function | Trigger Condition | Description |
|----------|-------------------|-------------|
| `ocrFallbackLLM(text, confidence)` | confidence < 80% | Re-extract data from OCR text |
| `matcherFallbackLLM(text, importo, tipoSpesa)` | tipoSpesa === 'altro' | Classify unrecognized expenses |
| `classifySpesaLLM(text)` | Direct classification needed | Standalone classifier |
| `anonymizeText(text)` | Always before LLM call | Remove PII (CF, names, addresses) |

**Privacy Safeguards**:
- All text anonymized before sending to LLM
- Removes: codice fiscale, names, addresses, phone numbers
- Replaces with `[RIMOSSO]` placeholder

**LLM Response Format** (Zod validated):
```typescript
{
  tipoSpesa: 'medicine' | 'medico' | 'palestra' | ...,
  importo: number,
  data: string | null,  // YYYY-MM-DD
  confidence: number,   // 0-100
  note: string
}
```

---

### 5.3 Matcher Service (`src/lib/matcher-service.ts`)

**Purpose**: Calculate IRPEF 2026 tax deductions based on expense type and amount.

**IRPEF 2026 Rules**:
| TipoSpesa | Aliquota | Franchigia | Limite | Rigo 730 |
|-----------|----------|------------|--------|----------|
| medicine | 19% | €129.11 | null | E1 |
| medico | 19% | €129.11 | null | E1 |
| palestra | 19% | €0 | €210 | E8-E10 cod.16 |
| asilo | 19% | €0 | €632 | E8-E10 cod.33 |
| bonifico | 50% | €0 | €96,000 (over 10 years) | E41-E43 |
| veterinario | 19% | €129.11 | €550 | E8-E10 cod.29 |
| trasporti | 19% | €0 | €250 | E8-E10 cod.40 |
| altro | 0% | - | - | - |

**Calculation Logic**:
```typescript
function calculateDetrazione(importo: number, rule: IRPEFRule): number {
  // Apply franchigia (threshold)
  const baseImponibile = Math.max(0, importo - rule.franchigia);

  // Apply limit if exists
  const cappedBase = rule.limite
    ? Math.min(baseImponibile, rule.limite)
    : baseImponibile;

  // Calculate deduction
  let detrazione = cappedBase * rule.aliquota;

  // Apply max deduction cap if exists
  if (rule.maxDetrazione) {
    detrazione = Math.min(detrazione, rule.maxDetrazione);
  }

  // Divide by years for multi-year deductions (ristrutturazioni)
  if (rule.rateAnni) {
    detrazione = detrazione / rule.rateAnni;
  }

  return Math.round(detrazione * 100) / 100;
}
```

**Output Interface**:
```typescript
interface Detrazione {
  tipoSpesa: TipoSpesa;
  descrizione: string;
  importoOriginale: number;
  importoDetraibile: number;
  aliquota: number;
  detrazione: number;
  rigo730: string;
  note: string;
  flagVerifica: boolean;  // true if LLM was used
}
```

---

### 5.4 PDF Service (`src/lib/pdf-service.ts`)

**Purpose**: Generate "Pratica Pronta" PDF document for CAF submission.

**PDF Structure**:
```
┌────────────────────────────────────────────┐
│  PRATICA PRONTA - DEDOTTO.ai               │
│  Stima Detrazioni IRPEF 2026               │
│  Data: [timestamp]                          │
├────────────────────────────────────────────┤
│  RIEPILOGO DETRAZIONI                      │
│  ┌────────────────────────────────────┐    │
│  │ Tipo Spesa    │ Importo │ Detraz.  │    │
│  │ Medicine      │ €150.00 │ €3.97    │    │
│  │ ...           │ ...     │ ...      │    │
│  └────────────────────────────────────┘    │
│                                            │
│  TOTALE RECUPERABILE: €XX.XX               │
├────────────────────────────────────────────┤
│  ISTRUZIONI PER IL CAF                     │
│  1. Conserva scontrini originali           │
│  2. Porta questo documento al CAF          │
│  3. Il CAF verificherà e inserirà nel 730  │
├────────────────────────────────────────────┤
│  DISCLAIMER                                │
│  Documento informativo. NON sostituisce    │
│  consulenza fiscale professionale.         │
│  Dati GDPR-compliant, cancellati dopo uso. │
└────────────────────────────────────────────┘
```

**Font**: Helvetica (embedded in pdf-lib)

---

### 5.5 Disclaimers (`src/lib/disclaimers.ts`)

**Purpose**: Centralized legal texts for UI integration.

**Categories**:
| Key | Usage | Length |
|-----|-------|--------|
| `DISCLAIMERS.home.hero` | Homepage hero | Short |
| `DISCLAIMERS.home.footer` | Homepage footer | Medium |
| `DISCLAIMERS.upload.privacyBanner` | Upload page | Short |
| `DISCLAIMERS.upload.analyzeConsent` | Before analyze | Medium |
| `DISCLAIMERS.results.header` | Results page | Medium |
| `DISCLAIMERS.results.flagVerifica` | Yellow flag items | Short |
| `DISCLAIMERS.results.sottoTotale` | Below total | Medium |
| `DISCLAIMERS.results.preDownload` | Before PDF download | Medium |
| `DISCLAIMERS.pdf.header` | PDF header | Short |
| `DISCLAIMERS.pdf.footer` | PDF footer | Long |
| `DISCLAIMERS.pdf.istruzioni` | PDF instructions | Long |
| `DISCLAIMERS.errors.*` | Error states | Various |
| `DISCLAIMERS.toasts.*` | Toast notifications | Short |
| `DISCLAIMERS.consent.*` | Consent modal | Medium |

**Short Versions** (`DISCLAIMERS_SHORT`):
- `footer`: "Strumento indicativo - verifica sempre con CAF o commercialista"
- `privacy`: "Dati GDPR-compliant, cancellati dopo uso"
- `notAdvice`: "Non sostituisce consulenza fiscale professionale"

---

## 6. API CONTRACT

### 6.1 POST /api/analyze

**Request**:
```typescript
// Content-Type: application/json
{
  image: string  // base64 encoded image (required)
}
```

**Validation** (Zod):
```typescript
const AnalyzeRequestSchema = z.object({
  image: z.string()
    .min(100, 'Immagine troppo piccola')
    .max(10_000_000, 'Immagine troppo grande (max 7.5MB)')
});
```

**Success Response** (200):
```typescript
{
  success: true,
  ocr: {
    tipoSpesa: TipoSpesa,
    importo: number,
    data: string | null,
    confidence: number,
    testoEstratto: string,
    source: 'tesseract' | 'llm_fallback'
  },
  detrazioni: Detrazione[],
  totaleRecuperabile: number,
  pdfBase64: string,  // base64 encoded PDF
  warnings: string[],
  processedAt: string  // ISO timestamp
}
```

**Error Response** (400/500):
```typescript
{
  success: false,
  error: string,
  detrazioni: [],
  totaleRecuperabile: 0
}
```

### 6.2 GET /api/analyze (Health Check)

**Response** (200):
```typescript
{
  status: 'healthy',
  service: 'DEDOTTO.ai API',
  version: '1.0.0',
  timestamp: string
}
```

---

## 7. PWA CONFIGURATION

### 7.1 Manifest (`public/manifest.json`)
```json
{
  "name": "DEDOTTO.ai - Recupera Detrazioni IRPEF",
  "short_name": "DEDOTTO",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "theme_color": "#2563eb",
  "background_color": "#f0f9ff"
}
```

### 7.2 Service Worker (`public/sw.js`)

**Caching Strategy**:
| Request Type | Strategy |
|--------------|----------|
| API calls (`/api/*`) | Network only, offline fallback JSON |
| Navigation | Network first, cache fallback |
| Static assets | Cache first, network fallback |

**Pre-cached Assets**:
- `/` (homepage)
- `/offline` (offline page)
- `/manifest.json`

---

## 8. TYPE DEFINITIONS

```typescript
// src/types/index.ts

type TipoSpesa =
  | 'medicine'
  | 'medico'
  | 'palestra'
  | 'asilo'
  | 'bonifico'
  | 'veterinario'
  | 'trasporti'
  | 'altro';

interface OCRResult {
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

interface Detrazione {
  tipoSpesa: TipoSpesa;
  descrizione: string;
  importoOriginale: number;
  importoDetraibile: number;
  aliquota: number;
  detrazione: number;
  rigo730: string;
  note: string;
  flagVerifica: boolean;
}

interface MatcherResult {
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  warnings: string[];
}

interface AnalyzeResponse {
  success: boolean;
  ocr?: OCRResult;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  pdfBase64?: string;
  error?: string;
  warnings?: string[];
  processedAt?: string;
}
```

---

## 9. SECURITY & PRIVACY

### 9.1 Data Handling
| Stage | Data Retention |
|-------|----------------|
| Image upload | Processed in memory, never saved to disk |
| OCR text | Anonymized before LLM, deleted after response |
| PDF generation | Generated in memory, sent to client |
| Server logs | No PII logged, only errors |

### 9.2 GDPR Compliance
- **Lawful basis**: Legitimate interest (user requests analysis)
- **Data minimization**: Only extract necessary fields
- **Storage limitation**: Zero persistence
- **Transparency**: Clear disclaimers at every step

### 9.3 Input Validation
- Zod schema validation on all API inputs
- Base64 size limits (max 7.5MB decoded)
- No file system writes

---

## 10. EVALUATION CRITERIA

When reviewing this codebase, evaluate against:

### 10.1 Code Quality
- [ ] TypeScript strict mode compliance
- [ ] Proper error handling with try/catch
- [ ] Clear function signatures with JSDoc
- [ ] No `any` types (except error handling)
- [ ] Consistent naming conventions

### 10.2 Architecture
- [ ] Clear separation of concerns (OCR/Matcher/PDF/LLM)
- [ ] Single responsibility per service
- [ ] Dependency injection ready
- [ ] Testable function design

### 10.3 Business Logic
- [ ] IRPEF 2026 rules correctly implemented
- [ ] Franchigia (threshold) calculations correct
- [ ] Multi-year deductions (ristrutturazioni) handled
- [ ] Edge cases covered (zero amounts, null dates)

### 10.4 Security
- [ ] No SQL/command injection vectors
- [ ] Input validation on all endpoints
- [ ] PII anonymization before LLM
- [ ] No secrets in code

### 10.5 UX Considerations
- [ ] Meaningful error messages in Italian
- [ ] Offline fallback page
- [ ] PWA installable
- [ ] Clear disclaimers

---

## 11. KNOWN LIMITATIONS

1. **OCR Accuracy**: Tesseract.js has ~70-85% accuracy on Italian receipts
2. **LLM Costs**: Azure OpenAI calls cost ~$0.001 per fallback
3. **No Authentication**: MVP has no user accounts
4. **Single Receipt**: Currently processes one receipt at a time
5. **No Database**: No history or session persistence

---

## 12. FUTURE ROADMAP

| Phase | Feature | Status |
|-------|---------|--------|
| MVP | Core OCR + Matcher + PDF | DONE |
| v1.1 | Professional UI integration | PENDING |
| v1.2 | Multi-receipt batch processing | PLANNED |
| v1.3 | Receipt history (local storage) | PLANNED |
| v2.0 | User accounts + cloud sync | FUTURE |

---

*Document generated for LLM evaluation. All code paths described are implemented and build-verified.*
