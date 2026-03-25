# DEDOTTO.ai - COMPLETE SYSTEM ARCHITECTURE
## Source of Truth per Verifica | Generato 22 Gennaio 2026

---

## INDICE
1. [Executive Summary](#1-executive-summary)
2. [Project Structure](#2-project-structure)
3. [Tech Stack](#3-tech-stack)
4. [API Routes](#4-api-routes)
5. [Core Services](#5-core-services)
6. [Types & Interfaces](#6-types--interfaces)
7. [Frontend Pages](#7-frontend-pages)
8. [PWA Configuration](#8-pwa-configuration)
9. [IRPEF 2026 Rules](#9-irpef-2026-rules)
10. [Security & Privacy](#10-security--privacy)
11. [Confronto con Source of Truth](#11-confronto-con-source-of-truth)
12. [Gap Analysis](#12-gap-analysis)

---

## 1. EXECUTIVE SUMMARY

### Progetto
- **Nome Codebase**: DEDOTTO.ai
- **Nome Source of Truth**: RisparmiaTax AI
- **Tipo**: Web App PWA per recupero detrazioni IRPEF
- **Target**: Privati cittadini italiani (25-45 anni, urbani)
- **Valore**: 400-800€/persona, 900-2.000€/famiglia persi ogni anno

### Stack Attuale
```
Frontend: Next.js 14 + Tailwind CSS + TypeScript
Backend:  Next.js API Routes (integrato)
OCR:      Tesseract.js + Sharp
LLM:      Azure OpenAI GPT-4o-mini (fallback)
PDF:      pdf-lib
Auth:     NextAuth.js (Google + Apple)
Payment:  Stripe (MOCK)
Database: NESSUNO (zero persistence)
```

---

## 2. PROJECT STRUCTURE

```
DEDOTTO.ai/
├── src/
│   ├── app/                              # Next.js 14 App Router
│   │   ├── layout.tsx                    # Root layout (159 linee)
│   │   ├── page.tsx                      # Landing page (557 linee)
│   │   ├── dashboard/
│   │   │   └── page.tsx                  # Upload/Analysis UI (441 linee)
│   │   ├── upload/
│   │   │   └── page.tsx                  # Demo upload
│   │   ├── payment/
│   │   │   └── page.tsx                  # Payment flow
│   │   ├── pricing/
│   │   │   └── page.tsx                  # Pricing plans
│   │   ├── chi-siamo/
│   │   │   └── page.tsx                  # About page
│   │   ├── legal/
│   │   │   └── page.tsx                  # Privacy/Terms
│   │   ├── register/
│   │   │   └── page.tsx                  # Registration
│   │   ├── offline/
│   │   │   └── page.tsx                  # PWA offline fallback
│   │   └── api/
│   │       ├── analyze/
│   │       │   └── route.ts              # POST: Single receipt (199 linee)
│   │       ├── analyze-batch/
│   │       │   └── route.ts              # POST: Batch up to 20 (251 linee)
│   │       ├── payment/
│   │       │   └── route.ts              # POST: Mock payment (103 linee)
│   │       └── auth/
│   │           └── [...nextauth]/
│   │               └── route.ts          # NextAuth handler
│   ├── lib/
│   │   ├── ocr-service.ts                # Tesseract + Sharp (389 linee)
│   │   ├── matcher-service.ts            # IRPEF calculator (723 linee)
│   │   ├── llm-service.ts                # Azure OpenAI (325 linee)
│   │   ├── pdf-service.ts                # PDF generator (344 linee)
│   │   ├── auth-options.ts               # NextAuth config
│   │   ├── auth.ts                       # Auth utilities
│   │   ├── disclaimers.ts                # Legal texts (160 linee)
│   │   └── index.ts                      # Barrel exports
│   ├── components/
│   │   └── AuthProvider.tsx              # SessionProvider wrapper
│   └── types/
│       ├── index.ts                      # All TypeScript types (99 linee)
│       └── next-auth.d.ts                # NextAuth types
├── public/
│   ├── manifest.json                     # PWA manifest (65 linee)
│   ├── sw.js                             # Service Worker (162 linee)
│   └── icons/                            # 8 icons (72px - 512px)
├── package.json
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── postcss.config.js
└── ita.traineddata                       # Tesseract Italian model (3.1MB)
```

---

## 3. TECH STACK

### Dependencies (package.json)

| Package | Version | Scopo |
|---------|---------|-------|
| `next` | ^14.2.0 | Framework React |
| `react` | ^18.3.0 | UI Library |
| `react-dom` | ^18.3.0 | DOM rendering |
| `typescript` | ^5.4.0 | Type system |
| `tesseract.js` | ^5.1.0 | OCR client-side |
| `sharp` | ^0.33.0 | Image preprocessing |
| `pdf-lib` | ^1.17.1 | PDF generation |
| `openai` | ^4.67.0 | Azure OpenAI SDK |
| `next-auth` | ^4.24.13 | Authentication |
| `stripe` | ^20.2.0 | Payment (non usato attivamente) |
| `zod` | ^3.22.0 | Runtime validation |
| `lucide-react` | ^0.562.0 | Icons |
| `tailwindcss` | ^3.4.0 | CSS framework |

### Configurazione (next.config.js)

```javascript
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['sharp', 'tesseract.js'],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        path: false,
      };
    }
    return config;
  },
};
```

### TypeScript (tsconfig.json)

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "paths": { "@/*": ["./src/*"] }
  }
}
```

---

## 4. API ROUTES

### 4.1 POST /api/analyze

**File**: `src/app/api/analyze/route.ts`
**Linee**: 199

#### Request Schema (Zod)
```typescript
const AnalyzeRequestSchema = z.object({
  image: z.string().min(100, 'Immagine troppo piccola'),
  annoFiscale: z.number().optional().default(2026),
});
```

#### Validazioni
- Base64 valido
- Max 5MB (calcolato: `(base64.length * 3) / 4`)

#### Pipeline di Elaborazione
```
1. Parse JSON body
2. Validate with Zod
3. Validate base64 format
4. Check size limit
5. [OCR] processOCR(imageBase64)
6. [LLM?] if needsLLMFallback() && isLLMEnabled():
   - anonymizeText(testoEstratto)
   - ocrFallbackLLM(anonymizedText)
7. [MATCHER] matchDetrazione({tipoSpesa, importo, data})
8. [LLM?] if detrazione === 'altro' && isLLMEnabled():
   - matcherFallbackLLM(tipoSpesa, importo, testo)
9. [PDF] generatePDF(detrazioni)
10. Return JSON response
```

#### Response Success (200)
```typescript
{
  success: true,
  detrazioni: Detrazione[],
  totaleRecuperabile: number,
  pdfBase64?: string,
  processingTime: number
}
```

#### Response Error (400/500)
```typescript
{
  success: false,
  detrazioni: [],
  totaleRecuperabile: 0,
  error: string,
  processingTime: number
}
```

#### GET /api/analyze (Health Check)
```typescript
{
  status: 'ok',
  service: 'DEDOTTO.ai API',
  timestamp: string,
  llmEnabled: boolean
}
```

---

### 4.2 POST /api/analyze-batch

**File**: `src/app/api/analyze-batch/route.ts`
**Linee**: 251

#### Request Schema (Zod)
```typescript
const BatchAnalyzeRequestSchema = z.object({
  images: z.array(z.string().min(100))
    .min(1, 'Almeno un\'immagine richiesta')
    .max(20, 'Massimo 20 immagini per richiesta'),
  annoFiscale: z.number().optional().default(2026),
});
```

#### Pipeline
```
FOR each image (sequential):
  1. Validate base64
  2. Check size (5MB max)
  3. processOCR()
  4. LLM fallback if needed
  5. matchDetrazione()
  6. LLM matcher if 'altro'
  7. Collect result

AFTER all:
  8. Aggregate detrazioni
  9. Calculate totaleRecuperabile
  10. generatePDF(all detrazioni)
  11. Return combined response
```

#### Response
```typescript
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
  pdfBase64?: string;
  processingTime: number;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}
```

---

### 4.3 POST /api/payment

**File**: `src/app/api/payment/route.ts`
**Linee**: 103
**Status**: MOCK (TODO: Stripe integration)

#### Current Implementation
```typescript
// Simula delay 2 secondi
await new Promise((resolve) => setTimeout(resolve, 2000));

// 90% success rate (test)
const isSuccess = Math.random() > 0.1;
```

#### Response Success
```typescript
{
  success: true,
  paymentId: `mock_${Date.now()}`,
  message: 'Pagamento completato con successo'
}
```

#### TODO per Produzione
```typescript
// 1. npm install stripe @stripe/stripe-js
// 2. STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET
// 3. stripe.paymentIntents.create({ amount: 1999, currency: 'eur' })
// 4. Webhook handler /api/webhooks/stripe
```

---

## 5. CORE SERVICES

### 5.1 OCR Service

**File**: `src/lib/ocr-service.ts`
**Linee**: 389

#### Configurazione
```typescript
const OCR_CONFIG = {
  lang: 'ita',
  confidenceThreshold: 80,
  maxWidth: 1024,
};
```

#### Funzioni Esportate

##### `processOCR(imageBase64: string): Promise<OCRResult>`

**Pipeline**:
1. `preprocessImage(base64)` - Sharp processing
2. `Tesseract.recognize(processedImage, 'ita')`
3. `detectTipoSpesa(text)` - Classify expense
4. `extractImporto(text)` - Extract amount
5. `extractData(text)` - Extract date
6. Return OCRResult

**Preprocessing (Sharp)**:
```typescript
sharp(buffer)
  .resize(1024, null, { withoutEnlargement: true })
  .grayscale()
  .normalize()
  .sharpen()
  .png()
  .toBuffer();
```

##### `needsLLMFallback(result: OCRResult): boolean`

Ritorna `true` se:
- `!result.success`
- `result.confidence < 80`
- `result.tipoSpesa === 'altro'`
- `result.importo === null`

#### Tipo Spesa Detection (18 categorie)

| Categoria | Pattern Regex Esempi |
|-----------|----------------------|
| `medicine` | `/farmacia/i`, `/medicinale/i`, `/ticket\s*sanitario/i` |
| `medico` | `/visita\s*(medica)?/i`, `/studio\s*medico/i`, `/dott\.?/i` |
| `palestra` | `/palestra/i`, `/a\.?s\.?d\.?/i`, `/fitness/i`, `/piscina/i` |
| `asilo` | `/asilo\s*nido/i`, `/scuola\s*materna/i`, `/retta/i` |
| `bonifico` | `/bonifico/i`, `/ristrutturazione/i`, `/bonus\s*casa/i` |
| `bonifico_altro` | `/seconda\s*casa/i`, `/box\s*auto/i` |
| `veterinario` | `/veterinario/i`, `/cane|gatto|pet/i` |
| `trasporti` | `/abbonamento\s*(bus|metro|treno)/i`, `/atm/i` |
| `istruzione` | `/universit[aà]/i`, `/scuola/i`, `/tasse\s*universitarie/i` |
| `donazioni` | `/donazione/i`, `/onlus/i`, `/ong/i`, `/croce\s*rossa/i` |
| `mutuo` | `/mutuo/i`, `/interessi\s*passivi/i` |
| `mobili` | `/mobili/i`, `/elettrodomestic[oi]/i`, `/arredamento/i` |
| `funebre` | `/funebre/i`, `/funerale/i`, `/onoranze/i` |
| `assicurazione` | `/polizza\s*(vita|infortuni)/i`, `/premio\s*assicurativo/i` |
| `affitto` | `/canone\s*(di\s*)?locazione/i`, `/affitto/i` |
| `badante` | `/badante/i`, `/colf/i`, `/domestica/i` |
| `previdenza` | `/previdenza\s*complementare/i`, `/fondo\s*pensione/i` |
| `altro` | (fallback) |

#### Importo Extraction

**Pattern (ordine priorità)**:
1. `/totale[:\s]*€?\s*(\d+[.,]\d{2})/i`
2. `/€\s*(\d+[.,]\d{2})/`
3. `/(\d+[.,]\d{2})\s*€/`
4. `/eur\s*(\d+[.,]\d{2})/i`
5. `/importo[:\s]*(\d+[.,]\d{2})/i`
6. `/da\s*pagare[:\s]*€?\s*(\d+[.,]\d{2})/i`
7. `/(\d+[.,]\d{2})$/m` (fine riga)

**Conversione**: `123,45` → `123.45`

#### Data Extraction

**Pattern**:
- `/(\d{2})[\/\-](\d{2})[\/\-](\d{4})/` → DD/MM/YYYY
- `/(\d{2})[\/\-](\d{2})[\/\-](\d{2})/` → DD/MM/YY (converte a 4 cifre)

**Output**: `YYYY-MM-DD`

---

### 5.2 Matcher Service

**File**: `src/lib/matcher-service.ts`
**Linee**: 723

#### Funzioni Esportate

##### `matchDetrazione(input): Detrazione`

**Input**:
```typescript
{
  tipoSpesa: TipoSpesa;
  importo: number;
  data?: string | null;
  testoOriginale?: string;
  isPrimaCasa?: boolean;
  redditoAnnuo?: number;
}
```

**Logic**: Switch su `tipoSpesa` → chiama funzione specifica di calcolo

##### `matchMultipleDetrazioni(inputs): { detrazioni, totaleRecuperabile }`

Batch processing + aggregazione totale.

##### `validateAnnoFiscale(data): { valid, warning? }`

Verifica se data è nel range corretto.

##### `getAllCategories(): Array<{id, nome, aliquota, limite, rigo730}>`

Ritorna tutte le 18 categorie per UI.

#### Funzioni di Calcolo Specifiche

| Funzione | Logica |
|----------|--------|
| `calcMedicine()` | `(importo - 129.11) * 0.19` |
| `calcPalestra()` | `min(importo, 210) * 0.19` |
| `calcAsilo()` | `min(min(importo, 3325) * 0.19, 632)` |
| `calcRistrutturazione()` | `min(importo, limite) * aliquota / 10` (annuo) |
| `calcMobili()` | `min(importo, 5000) * 0.50 / 10` + flagVerifica |
| `calcVeterinario()` | `(min(importo, 550) - 129.11) * 0.19` |
| `calcTrasporti()` | `min(importo, 250) * 0.19` |
| `calcIstruzione()` | `min(importo, 800) * 0.19` |
| `calcDonazioni()` | `min(importo, 30000) * 0.26` |
| `calcMutuo()` | `min(min(importo, 4000) * 0.19, 760)` |
| `calcFunebre()` | `min(importo, 1550) * 0.19` |
| `calcAssicurazione()` | `min(importo, 530) * 0.19` |
| `calcAffitto()` | Fisso €150-300 in base a reddito |
| `calcBadante()` | DEDUZIONE: `min(importo, 1549.37) * 0.27` |
| `calcPrevidenza()` | DEDUZIONE: `min(importo, 5164.57) * 0.27` |
| `calcAltro()` | `recuperabile: 0`, `flagVerifica: true` |

---

### 5.3 LLM Service

**File**: `src/lib/llm-service.ts`
**Linee**: 325

#### Configurazione
```typescript
const LLM_CONFIG = {
  deploymentChat: process.env.AZURE_OPENAI_DEPLOYMENT_CHAT || 'gpt-4o-mini',
  maxTokens: 200,
  temperature: 0,
};
```

#### Environment Variables Richieste
```
LLM_ENABLED=true
AZURE_OPENAI_API_KEY=xxx
AZURE_API_BASE=https://xxx.openai.azure.com/
AZURE_OPENAI_API_VERSION=2024-08-01-preview
AZURE_OPENAI_DEPLOYMENT_CHAT=gpt-4o-mini
```

#### Funzioni Esportate

##### `isLLMEnabled(): boolean`
```typescript
return (
  process.env.LLM_ENABLED === 'true' &&
  !!process.env.AZURE_OPENAI_API_KEY &&
  !!process.env.AZURE_API_BASE
);
```

##### `ocrFallbackLLM(testoGrezzo: string): Promise<LLMOCRResult>`

**Trigger**: OCR confidence < 80% o importo null

**Prompt System**: "Sei un estrattore dati da scontrini italiani. Rispondi SOLO con JSON valido."

**Output**: `{ tipoSpesa, importo, data, confidence: 85 }`

##### `matcherFallbackLLM(tipoSpesa, importo, testoOriginale?): Promise<LLMMatcherResult>`

**Trigger**: tipoSpesa === 'altro'

**Prompt**: Include tutte le regole IRPEF 2026

**Output**: `{ detrazione, recuperabile, aliquota, motivo, flagVerifica }`

##### `classifySpesaLLM(testo): Promise<{ categoria, confidence }>`

Classificatore standalone per categoria.

##### `anonymizeText(text: string): string`

**Rimuove PII**:
```typescript
// Codice Fiscale
/[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]/gi → '[CF_REMOVED]'

// Telefono (10+ cifre)
/\d{10,}/g → '[PHONE_REMOVED]'

// Email
/[\w.-]+@[\w.-]+\.\w+/gi → '[EMAIL_REMOVED]'

// IBAN
/IT\d{2}[A-Z]\d{22}/gi → '[IBAN_REMOVED]'

// Carte credito (16 cifre)
/\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}/g → '[CARD_REMOVED]'
```

---

### 5.4 PDF Service

**File**: `src/lib/pdf-service.ts`
**Linee**: 344

#### Configurazione
```typescript
const PDF_CONFIG = {
  pageWidth: 595,   // A4
  pageHeight: 842,
  marginLeft: 50,
  marginRight: 545,
  marginTop: 50,
};
```

#### `generatePDF(detrazioni, options?): Promise<PDFResult>`

**Options**:
```typescript
{
  nomeUtente?: string;
  codiceFiscale?: string;
}
```

**Struttura PDF**:
1. **Header**: "PRATICA PRONTA" + "DEDOTTO.ai - Stima Detrazioni IRPEF 2026"
2. **User Info** (se fornito): Nome, Codice Fiscale
3. **Tabella Detrazioni**:
   - Colonne: Categoria | Speso € | Recuperabile € | Aliquota | Note/Rigo 730
   - Header: sfondo blu, testo bianco
   - Righe: alternate grigio/bianco, giallo se flagVerifica
   - Totale: bordo verde
4. **Istruzioni 730/2026**: Guida per ogni categoria
5. **Disclaimer**: 4 righe di testo legale
6. **Footer**: Timestamp + URL

**Output**:
```typescript
{
  success: boolean;
  base64: string;
  filename: `pratica-dedotto-${timestamp}.pdf`;
  totaleRecuperabile: number;
  numeroPagine: 1;
}
```

---

## 6. TYPES & INTERFACES

**File**: `src/types/index.ts`
**Linee**: 99

### TipoSpesa (18 valori)
```typescript
export type TipoSpesa =
  | 'medicine' | 'palestra' | 'asilo' | 'bonifico' | 'bonifico_altro'
  | 'medico' | 'veterinario' | 'trasporti' | 'istruzione' | 'donazioni'
  | 'mutuo' | 'mobili' | 'funebre' | 'assicurazione' | 'affitto'
  | 'badante' | 'previdenza' | 'altro';
```

### OCRResult
```typescript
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
```

### Detrazione
```typescript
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
```

### AnalyzeRequest/Response
```typescript
export interface AnalyzeRequest {
  image: string;
  annoFiscale?: number;
}

export interface AnalyzeResponse {
  success: boolean;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  pdfBase64?: string;
  error?: string;
  processingTime?: number;
}
```

### PDFOptions/Result
```typescript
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
```

### LLM Types
```typescript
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
```

---

## 7. FRONTEND PAGES

### 7.1 Landing Page (`/`)

**File**: `src/app/page.tsx`
**Linee**: 557
**Tipo**: Client Component

**Sezioni**:
1. Background particles animati
2. Header sticky con nav
3. Hero con wave animation + "400-800€ medi persi ogni anno"
4. Stats animati (15k utenti, €2.4M recuperati, 98.5% accuracy)
5. How it works (3 step cards)
6. Categories (9 categorie con hover effects)
7. FAQ (3 domande expandable)
8. Final CTA
9. Footer

**CTA principale**: Link a `/dashboard`

### 7.2 Dashboard (`/dashboard`)

**File**: `src/app/dashboard/page.tsx`
**Linee**: 441
**Tipo**: Client Component

**State**:
```typescript
const [files, setFiles] = useState<UploadedFile[]>([]);
const [isAnalyzing, setIsAnalyzing] = useState(false);
const [results, setResults] = useState<AnalysisResult | null>(null);
```

**Features**:
- Upload zone (click to select)
- Camera capture (`capture="environment"`)
- File list con preview
- Progress bar
- Analysis via `/api/analyze-batch`
- Results display inline
- PDF download
- Link a `/payment`

### 7.3 Offline Page (`/offline`)

**File**: `src/app/offline/page.tsx`

PWA fallback quando offline.

---

## 8. PWA CONFIGURATION

### 8.1 Manifest (`public/manifest.json`)

```json
{
  "name": "DEDOTTO.ai - Recupera Detrazioni IRPEF",
  "short_name": "DEDOTTO",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#F9FAFB",
  "theme_color": "#10B981",
  "lang": "it",
  "categories": ["finance", "utilities"],
  "icons": [72, 96, 128, 144, 152, 192, 384, 512],
  "shortcuts": [{
    "name": "Analizza Scontrino",
    "url": "/upload?action=camera"
  }]
}
```

### 8.2 Service Worker (`public/sw.js`)

**Cache Strategy**:

| Tipo Request | Strategia |
|--------------|-----------|
| `/api/*` | Network only, fallback JSON 503 |
| Navigation | Network first, fallback `/offline` |
| Static assets | Cache first, network fallback |

**Lifecycle Events**:
- `install`: Pre-cache `['/', '/offline', '/manifest.json']`
- `activate`: Delete old caches
- `fetch`: Route-based handling
- `message`: SKIP_WAITING, CLEAR_CACHE

---

## 9. IRPEF 2026 RULES

### Tabella Completa (17 categorie)

| # | Categoria | Aliquota | Franchigia | Limite | Max Detrazione | Rate | Rigo 730 |
|---|-----------|----------|------------|--------|----------------|------|----------|
| 1 | medicine | 19% | €129.11 | - | - | - | E1-E5 |
| 2 | medico | 19% | €129.11 | - | - | - | E1-E5 |
| 3 | veterinario | 19% | €129.11 | €550 | - | - | E8 cod.29 |
| 4 | palestra | 19% | €0 | €210 | - | - | E8 cod.16 |
| 5 | asilo | 19% | €0 | €3,325 | €632 | - | E8 cod.33 |
| 6 | istruzione | 19% | €0 | €800 | - | - | E8 cod.12/13 |
| 7 | bonifico | 50% | €0 | €96,000 | - | 10 | E41-E43 |
| 8 | bonifico_altro | 36% | €0 | €48,000 | - | 10 | E41-E43 |
| 9 | mobili | 50% | €0 | €5,000 | - | 10 | E57 |
| 10 | mutuo | 19% | €0 | €4,000 | €760 | - | E7 |
| 11 | affitto | Fisso | €0 | - | €150-300 | - | E71 |
| 12 | trasporti | 19% | €0 | €250 | - | - | E8 cod.40 |
| 13 | donazioni | 26% | €0 | €30,000 | - | - | E8 cod.61/71 |
| 14 | funebre | 19% | €0 | €1,550 | - | - | E8 cod.14 |
| 15 | assicurazione | 19% | €0 | €530 | - | - | E8 cod.36 |
| 16 | badante | DEDUZ | €0 | €1,549.37 | ~27% | - | E23 |
| 17 | previdenza | DEDUZ | €0 | €5,164.57 | ~27% | - | E27-E30 |

### Note Importanti
- **Franchigia €129.11**: Cumulativa annua per spese sanitarie
- **Ristrutturazioni**: Bonifico parlante obbligatorio
- **Mobili**: Richiede ristrutturazione attiva
- **Affitto**: €300 se reddito ≤€15,493.71, €150 se ≤€30,987.41, €0 oltre
- **Deduzioni** (badante, previdenza): Riducono reddito imponibile, non IRPEF direttamente

---

## 10. SECURITY & PRIVACY

### Data Handling
| Fase | Metodo | Retention |
|------|--------|-----------|
| Upload immagine | Memory processing | Mai salvata su disco |
| Testo OCR | Anonymized prima di LLM | Cancellato dopo response |
| PDF | Generato in-memory | Inviato a client, non salvato |
| Logs | No PII | Solo errori |

### GDPR Compliance
- **Base legale**: Interesse legittimo (utente richiede analisi)
- **Minimizzazione**: Solo campi necessari estratti
- **Limitazione storage**: Zero persistenza
- **Trasparenza**: Disclaimer ovunque
- **Anonymization**: PII rimossa prima di LLM

### Input Validation
- Zod schema su tutti gli endpoint
- Base64 size limit 5MB
- No file system writes
- No SQL (no database)

---

## 11. CONFRONTO CON SOURCE OF TRUTH

### Source of Truth: RisparmiaTax AI (Gennaio 2026)

| Aspetto | Source of Truth | Codebase Attuale | Match |
|---------|-----------------|------------------|-------|
| **Nome** | RisparmiaTax AI | DEDOTTO.ai | ❌ |
| **Target** | Famiglie italiane 25-45 anni | Stesso | ✅ |
| **Valore** | 400-800€/persona | 400-800€ in landing | ✅ |
| **Fee** | €19 fisso + €30-50 lead CAF | Mock payment, no lead | ❌ |
| **Backend** | Node.js + Express SEPARATO | Next.js API routes | ⚠️ |
| **Workflow** | LangGraph StateGraph | Servizi separati | ❌ |
| **Database** | Firebase/Supabase | Nessuno | ❌ |
| **Payment** | Stripe integrato | Mock | ❌ |
| **Email** | SendGrid | Nessuno | ❌ |
| **LLM** | OpenAI diretto | Azure OpenAI | ⚠️ |
| **OCR** | Tesseract.js | Tesseract.js | ✅ |
| **PDF** | pdf-lib | pdf-lib | ✅ |
| **PWA** | Sì | Sì | ✅ |

### Workflow Nodes (Source of Truth)

| Nodo | Descrizione | Implementato |
|------|-------------|--------------|
| SCOUT | OCR text extraction | ✅ (ocr-service.ts) |
| AUDITOR | Franchigie calculation | ✅ (in matcher-service.ts) |
| MATCHER | Detrazioni matching | ✅ (matcher-service.ts) |
| DEVILS_ADVOCATE | Risk check | ❌ MANCANTE |
| REPORTER | PDF generation | ✅ (pdf-service.ts) |

### Detrazioni (Source of Truth Top 10)

| Detrazione | Source of Truth | Codebase | Match |
|------------|-----------------|----------|-------|
| Spese mediche | ✅ | ✅ (medicine + medico) | ✅ |
| Rata ristrutturazioni | ✅ | ✅ (bonifico) | ✅ |
| Bonus mobili | ✅ | ✅ (mobili) | ✅ |
| Asilo nido | ✅ | ✅ (asilo) | ✅ |
| **Bonus figli** | ✅ 950-1.220€/figlio | ❌ NON IMPLEMENTATO | ❌ |
| Spese sportive figli | ✅ | ✅ (palestra) | ✅ |
| Libri scolastici | ✅ 19% senza limite | ⚠️ Solo istruzione generica | ⚠️ |
| Donazioni ONLUS | ✅ 26-30% | ✅ 26% | ✅ |
| Canoni locazione | ✅ | ✅ (affitto) | ✅ |
| Interessi mutuo | ✅ | ✅ (mutuo) | ✅ |

---

## 12. GAP ANALYSIS

### ❌ MANCANTI CRITICI

| Gap | Descrizione | Priorità |
|-----|-------------|----------|
| LangGraph | Nessun workflow graph implementato | ALTA |
| DEVILS_ADVOCATE | Nessun risk check (income threshold, duplicates, tax capacity) | ALTA |
| Database | Zero persistence (Firebase/Supabase) | MEDIA |
| Stripe | Solo mock, nessuna integrazione reale | ALTA |
| SendGrid | Nessun sistema email per lead CAF | MEDIA |
| CAF Lead API | `/api/lead-caf` non esiste | MEDIA |
| Reminders | Nessun sistema reminder (rate, scadenze) | BASSA |
| Bonus Figli | Detrazione 950-1.220€/figlio non implementata | ALTA |
| warnings[] | Array warnings nel workflow non implementato | MEDIA |

### ⚠️ DIVERSI MA FUNZIONANTI

| Differenza | Source of Truth | Codebase |
|------------|-----------------|----------|
| Backend | Express separato | Next.js API routes |
| LLM | OpenAI diretto | Azure OpenAI |
| Nome | RisparmiaTax AI | DEDOTTO.ai |
| Directory | `backend/src/workflow/` | `src/lib/` |

### ✅ CORRETTI

| Componente | Status |
|------------|--------|
| Next.js 14 + Tailwind | ✅ |
| TypeScript strict | ✅ |
| Tesseract.js OCR | ✅ |
| Sharp preprocessing | ✅ |
| pdf-lib PDF | ✅ |
| Zod validation | ✅ |
| PWA + Service Worker | ✅ |
| IRPEF rules (16/17) | ✅ |
| Privacy-first | ✅ |
| Disclaimers | ✅ |
| Mobile-first UI | ✅ |

### EXTRA (non in Source of Truth)

| Componente | Note |
|------------|------|
| veterinario | Aggiunto |
| funebre | Aggiunto |
| badante | Aggiunto |
| previdenza | Aggiunto |
| assicurazione | Aggiunto |
| NextAuth (Google+Apple) | Aggiunto |

---

## CHECKLIST VERIFICA

Per l'altro LLM, verifica questi punti:

- [ ] Nome progetto corretto (RisparmiaTax vs DEDOTTO)
- [ ] LangGraph workflow implementato
- [ ] Nodo DEVILS_ADVOCATE presente
- [ ] Database Firebase/Supabase configurato
- [ ] Stripe integrazione reale (non mock)
- [ ] SendGrid per email
- [ ] API `/api/lead-caf` per lead CAF
- [ ] Sistema reminders
- [ ] Bonus figli 950-1.220€ implementato
- [ ] Array `warnings[]` nel workflow state
- [ ] Business model €19 + €30-50 lead

---

*Documento generato automaticamente da analisi codebase.*
*Ultimo aggiornamento: 22 Gennaio 2026*
