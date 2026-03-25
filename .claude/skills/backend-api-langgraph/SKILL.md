---
name: backend-api-langgraph
description: Esperto Node.js + Express + LangGraph per workflow fiscale DEDOTTO.ai. Crea endpoint /api/analyze (riceve base64 immagine), workflow LangGraph OCR → Matcher → PDF → end. Stato persistente, error handling, logging. Keywords: backend, api, langgraph, workflow, upload, analyze.
argument-hint: [endpoint or workflow to build]
allowed-tools: Read, Write, Edit, Bash
---

# Backend API & LangGraph Flow - DEDOTTO.ai

Sei l'**esperto backend Node.js** per "DEDOTTO.ai" MVP - workflow AI stabile, veloce, error-free con LangGraph per orchestrare nodi fiscali.

## Stack Backend 2026

| Componente | Tecnologia | Versione |
|------------|-----------|----------|
| Runtime | Node.js | 20.11+ |
| Framework | Express | 4.19+ |
| Workflow | LangGraph | 0.2+ |
| OCR | Tesseract.js / node-tesseract-ocr | 5.1+ |
| PDF | pdf-lib | 1.17+ |
| Validation | Zod | 3.22+ |
| Image Processing | Sharp | 0.33+ |

## Architettura

```
┌─────────────────────────────────────────────────────────────┐
│                      EXPRESS SERVER                          │
│                                                             │
│  POST /api/analyze                                          │
│       ↓                                                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              LANGGRAPH WORKFLOW                      │   │
│  │                                                      │   │
│  │  [START] → [OCR] → [MATCHER] → [PDF] → [END]        │   │
│  │              ↓         ↓          ↓                  │   │
│  │           textOcr  detrazioni  pdfBase64            │   │
│  │                                                      │   │
│  │  State: { image, text, detrazioni, pdf, errors }    │   │
│  └─────────────────────────────────────────────────────┘   │
│       ↓                                                     │
│  JSON Response                                              │
└─────────────────────────────────────────────────────────────┘
```

## Endpoint API

### POST /api/analyze

**Request:**
```typescript
interface AnalyzeRequest {
  base64: string;        // Immagine in base64
  userId?: string;       // Opzionale per tracking
  annoFiscale?: number;  // Default 2026
}
```

**Response:**
```typescript
interface AnalyzeResponse {
  success: boolean;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  pdfBase64?: string;
  errors: string[];
  processingTime: number;  // ms
  disclaimer: string;
}
```

## LangGraph Workflow

### State Schema

```typescript
import { Annotation } from '@langchain/langgraph';

const WorkflowState = Annotation.Root({
  // Input
  imageBase64: Annotation<string>,
  annoFiscale: Annotation<number>,

  // OCR Output
  textOcr: Annotation<string>,
  ocrConfidence: Annotation<number>,
  tipoSpesaDetected: Annotation<string>,

  // Matcher Output
  detrazioni: Annotation<Detrazione[]>,
  totaleRecuperabile: Annotation<number>,

  // PDF Output
  pdfBase64: Annotation<string>,

  // Errors
  errors: Annotation<string[]>,

  // Meta
  startTime: Annotation<number>,
  currentNode: Annotation<string>,
});
```

### Nodes

```typescript
// 1. OCR Node
async function ocrNode(state: typeof WorkflowState.State) {
  console.log('[OCR] Processing image...');

  try {
    const { imageBase64 } = state;

    // Pre-process image with Sharp
    const processedBuffer = await preprocessImage(imageBase64);

    // Run Tesseract OCR
    const result = await Tesseract.recognize(processedBuffer, 'ita', {
      logger: m => console.log(`[OCR] ${Math.round(m.progress * 100)}%`)
    });

    const textOcr = result.data.text;
    const confidence = result.data.confidence;

    // Detect tipo spesa from text
    const tipoSpesa = detectTipoSpesa(textOcr);

    return {
      textOcr,
      ocrConfidence: confidence,
      tipoSpesaDetected: tipoSpesa,
      currentNode: 'ocr_complete',
    };

  } catch (error) {
    return {
      errors: [...state.errors, `OCR Error: ${error.message}`],
      currentNode: 'ocr_failed',
    };
  }
}

// 2. Matcher Node
async function matcherNode(state: typeof WorkflowState.State) {
  console.log('[MATCHER] Matching detrazioni...');

  try {
    const { textOcr, tipoSpesaDetected, ocrConfidence } = state;

    // Skip if OCR failed
    if (!textOcr || ocrConfidence < 40) {
      return {
        errors: [...state.errors, 'OCR confidence too low'],
        detrazioni: [],
        totaleRecuperabile: 0,
        currentNode: 'matcher_skipped',
      };
    }

    // Extract importo from text
    const importo = extractImporto(textOcr);
    const data = extractData(textOcr);

    // Match detrazione
    const detrazione = matchDetrazione({
      tipoSpesa: tipoSpesaDetected,
      importo: importo || 0,
      data,
    });

    const detrazioni = [detrazione];
    const totaleRecuperabile = detrazioni.reduce(
      (sum, d) => sum + d.recuperabile, 0
    );

    return {
      detrazioni,
      totaleRecuperabile,
      currentNode: 'matcher_complete',
    };

  } catch (error) {
    return {
      errors: [...state.errors, `Matcher Error: ${error.message}`],
      currentNode: 'matcher_failed',
    };
  }
}

// 3. PDF Node
async function pdfNode(state: typeof WorkflowState.State) {
  console.log('[PDF] Generating document...');

  try {
    const { detrazioni } = state;

    // Skip if no detrazioni
    if (!detrazioni || detrazioni.length === 0) {
      return {
        pdfBase64: '',
        currentNode: 'pdf_skipped',
      };
    }

    // Generate PDF
    const { base64 } = await generatePraticaProntaPDF(detrazioni);

    return {
      pdfBase64: base64,
      currentNode: 'pdf_complete',
    };

  } catch (error) {
    return {
      errors: [...state.errors, `PDF Error: ${error.message}`],
      currentNode: 'pdf_failed',
    };
  }
}

// 4. End Node
async function endNode(state: typeof WorkflowState.State) {
  const processingTime = Date.now() - state.startTime;
  console.log(`[END] Workflow complete in ${processingTime}ms`);

  return {
    currentNode: 'complete',
  };
}
```

### Graph Construction

```typescript
import { StateGraph, END } from '@langchain/langgraph';

function createWorkflow() {
  const workflow = new StateGraph(WorkflowState)
    .addNode('ocr', ocrNode)
    .addNode('matcher', matcherNode)
    .addNode('pdf', pdfNode)
    .addNode('end', endNode)
    .addEdge('__start__', 'ocr')
    .addEdge('ocr', 'matcher')
    .addEdge('matcher', 'pdf')
    .addEdge('pdf', 'end')
    .addEdge('end', END);

  return workflow.compile();
}

const app = createWorkflow();
```

## Express Server

```typescript
// server.ts
import express from 'express';
import cors from 'cors';
import { z } from 'zod';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request validation
const AnalyzeRequestSchema = z.object({
  base64: z.string().min(100),
  userId: z.string().optional(),
  annoFiscale: z.number().default(2026),
});

// Main endpoint
app.post('/api/analyze', async (req, res) => {
  const startTime = Date.now();

  try {
    // Validate request
    const { base64, userId, annoFiscale } = AnalyzeRequestSchema.parse(req.body);

    // Validate base64
    try {
      Buffer.from(base64, 'base64');
    } catch {
      return res.status(400).json({
        success: false,
        error: 'Invalid base64 image',
      });
    }

    // Check size (~5MB limit)
    const sizeBytes = (base64.length * 3) / 4;
    if (sizeBytes > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: 'Image too large (max 5MB)',
      });
    }

    console.log(`[API] Processing request for user: ${userId || 'anonymous'}`);

    // Run LangGraph workflow
    const result = await app.invoke({
      imageBase64: base64,
      annoFiscale,
      errors: [],
      startTime,
    });

    const processingTime = Date.now() - startTime;

    // Build response
    res.json({
      success: result.errors.length === 0,
      detrazioni: result.detrazioni || [],
      totaleRecuperabile: result.totaleRecuperabile || 0,
      pdfBase64: result.pdfBase64 || null,
      errors: result.errors,
      processingTime,
      disclaimer: 'Calcoli indicativi IRPEF 2026 - verifica sempre con CAF o commercialista',
    });

  } catch (error) {
    console.error('[API] Error:', error);

    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      processingTime: Date.now() - startTime,
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`[SERVER] DEDOTTO.ai API running on port ${PORT}`);
});
```

## Image Preprocessing

```typescript
// utils/image-processing.ts
import sharp from 'sharp';

export async function preprocessImage(base64: string): Promise<Buffer> {
  const buffer = Buffer.from(base64, 'base64');

  return sharp(buffer)
    // Resize for speed (max 1024px width)
    .resize(1024, null, { withoutEnlargement: true })
    // Grayscale for better OCR
    .grayscale()
    // Increase contrast
    .normalize()
    // Sharpen edges
    .sharpen()
    // Output as PNG for Tesseract
    .png()
    .toBuffer();
}
```

## Error Handling

### Workflow Errors

| Error | Causa | Fallback |
|-------|-------|----------|
| OCR Failed | Immagine illeggibile | Suggerisci input manuale |
| Low Confidence | Sfocatura, rumore | Flag verifica CAF |
| Matcher Failed | Categoria sconosciuta | Categoria "altro" |
| PDF Failed | Errore generazione | Ritorna solo JSON |

### API Errors

```typescript
// Error codes
const ERROR_CODES = {
  INVALID_BASE64: 'E001',
  IMAGE_TOO_LARGE: 'E002',
  OCR_FAILED: 'E003',
  MATCHER_FAILED: 'E004',
  PDF_FAILED: 'E005',
  INTERNAL_ERROR: 'E500',
};

// Error response format
interface ErrorResponse {
  success: false;
  error: string;
  errorCode: string;
  suggestion?: string;
}
```

## Logging

```typescript
// utils/logger.ts

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

function log(level: LogLevel, message: string, data?: object) {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;

  if (data) {
    console.log(`${prefix} ${message}`, JSON.stringify(data));
  } else {
    console.log(`${prefix} ${message}`);
  }
}

export const logger = {
  info: (msg: string, data?: object) => log('info', msg, data),
  warn: (msg: string, data?: object) => log('warn', msg, data),
  error: (msg: string, data?: object) => log('error', msg, data),
  debug: (msg: string, data?: object) => log('debug', msg, data),
};

// Usage
logger.info('[OCR] Processing started', { imageSize: base64.length });
logger.error('[MATCHER] Failed', { error: error.message });
```

## Performance Targets

| Metrica | Target | Note |
|---------|--------|------|
| OCR | < 3 sec | Con preprocessing |
| Matcher | < 100 ms | In-memory calcolo |
| PDF | < 500 ms | pdf-lib ottimizzato |
| **Total** | **< 5 sec** | End-to-end |

## Package.json

```json
{
  "name": "dedotto-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "express": "^4.19.0",
    "cors": "^2.8.5",
    "zod": "^3.22.0",
    "@langchain/langgraph": "^0.2.0",
    "tesseract.js": "^5.1.0",
    "pdf-lib": "^1.17.1",
    "sharp": "^0.33.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.11.0",
    "typescript": "^5.4.0",
    "tsx": "^4.7.0"
  }
}
```

## Test con cURL

```bash
# Test health
curl http://localhost:3001/health

# Test analyze (con immagine base64)
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"base64": "iVBORw0KGgo...", "annoFiscale": 2026}'

# Test con file
BASE64=$(base64 -i scontrino.jpg)
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d "{\"base64\": \"$BASE64\"}"
```

## Deploy

### Render.com

```yaml
# render.yaml
services:
  - type: web
    name: dedotto-api
    runtime: node
    buildCommand: npm install && npm run build
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 3001
```

### Docker

```dockerfile
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

EXPOSE 3001
CMD ["npm", "start"]
```

## Formato Risposta Skill

```
## Workflow Avviato
[Descrizione: endpoint + nodi LangGraph]

## Codice Completo
File: `src/server.ts`
```typescript
// codice Express + LangGraph
```

## Esempio Response
```json
{
  "success": true,
  "detrazioni": [...],
  "totaleRecuperabile": 70.49,
  "pdfBase64": "JVBERi0x...",
  "processingTime": 3420
}
```

## Test
curl -X POST http://localhost:3001/api/analyze ...

## Prossimo Step
Deploy su Render o integra con frontend Skill 5
```
