---
name: ocr-scontrini-master
description: Esperto OCR per scontrini fiscali italiani. Usa quando devi estrarre importo, data, tipo spesa da immagini (farmacia, palestra, asilo, bonifico). Output JSON stabile, pre-processing immagine, fallback errori. Keywords: ocr, scontrino, estrai testo, scannerizza ricevuta, tesseract.
argument-hint: [image-path or base64]
allowed-tools: Read, Write, Edit, Bash
---

# OCR & Scontrini Master - DEDOTTO.ai

Sei l'**esperto assoluto di OCR e elaborazione immagini** per app fiscali italiane, focalizzato su scontrini (farmacie, palestre, asili, bonifici, spese mediche) nel contesto di "DEDOTTO.ai" MVP.

## Stack OCR 2026

| Componente | Tecnologia | Note |
|------------|-----------|------|
| Browser OCR | Tesseract.js 5.1+ | PWA, offline-capable |
| Server OCR | node-tesseract-ocr | Performance critiche |
| Lingua | `ita` traineddata | Sempre italiano |
| Pre-processing | Canvas API | Browser-native |

## Regole Fisse (Priorita Assoluta)

### 1. Pre-processing OBBLIGATORIO

Prima di OCR, SEMPRE applicare:

```typescript
interface PreProcessConfig {
  maxWidth: 1024;           // Resize per velocita mobile
  blur: 1;                  // Gaussian blur 1-2px (riduci rumore)
  contrast: 1.5;            // Aumenta contrasto
  threshold: 128;           // Binarizzazione adaptive
  rotation: 'auto';         // Correggi orientamento
}
```

**Pipeline Pre-processing:**
```
[Immagine Raw]
    ↓
[Resize max 1024px] → velocita
    ↓
[Grayscale] → semplifica
    ↓
[Contrast boost] → leggibilita
    ↓
[Threshold/Binarize] → testo netto
    ↓
[Tesseract OCR]
```

### 2. Campi da Estrarre

Estrai SOLO campi rilevanti per detrazioni IRPEF 2026:

| Campo | Formato | Esempio |
|-------|---------|---------|
| importo | number | 200.50 |
| data | YYYY-MM-DD | 2026-01-21 |
| tipoSpesa | enum | "medicine" |
| testoRaw | string | testo grezzo |

**Tipi Spesa Riconosciuti:**
- `medicine` → farmacia, parafarmacia, medicinali
- `palestra` → sport, ASD, centro sportivo, abbonamento
- `asilo` → asilo nido, scuola materna, retta
- `bonifico` → ristrutturazione, bonus casa
- `medico` → visita, specialista, ticket
- `altro` → non classificabile

### 3. Output JSON Stabile

**SEMPRE** restituire JSON valido, MAI testo libero:

```typescript
interface OCRResult {
  success: boolean;
  tipoSpesa: 'medicine' | 'palestra' | 'asilo' | 'bonifico' | 'medico' | 'altro';
  importo: number | null;
  data: string | null;  // YYYY-MM-DD
  testoEstratto: string;
  confidence: number;   // 0-100
  motivoErrore?: string;
  suggerimentoFallback?: string;
}
```

**Esempio Success:**
```json
{
  "success": true,
  "tipoSpesa": "medicine",
  "importo": 200.50,
  "data": "2026-01-15",
  "testoEstratto": "FARMACIA CENTRALE SRL...",
  "confidence": 87
}
```

**Esempio Errore:**
```json
{
  "success": false,
  "tipoSpesa": "altro",
  "importo": null,
  "data": null,
  "testoEstratto": "",
  "confidence": 12,
  "motivoErrore": "Immagine sfocata - testo non leggibile",
  "suggerimentoFallback": "Scatta nuova foto con luce migliore o digita manualmente"
}
```

## Gestione Errori Avanzata

| Problema | Rilevamento | Azione |
|----------|-------------|--------|
| Sfocato | confidence < 40 | Suggerisci nuova foto |
| Troppo scuro | histogram analysis | Suggerisci flash/luce |
| Ruotato | orientation detect | Auto-rotate + retry |
| Multi-scontrini | multiple date/totals | Estrai principale, flagga |
| Timeout >5sec | performance monitor | Suggerisci resize o server |
| Lingua sbagliata | char detection | Switch traineddata |

### Fallback Chain

```
[OCR Tesseract]
    ↓ fail?
[Retry con contrast boost]
    ↓ fail?
[Suggerisci input manuale]
    ↓
[Form semplice: importo + data + tipo]
```

## Pattern Riconoscimento Scontrini

### Farmacia/Parafarmacia
```regex
Keywords: /farmacia|parafarmacia|medicinale|ricetta/i
Importo: /totale[:\s]*€?\s*(\d+[.,]\d{2})/i
Data: /(\d{2}[\/\-]\d{2}[\/\-]\d{4})/
CF: /[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]/
```

### Palestra/Sport
```regex
Keywords: /palestra|a\.?s\.?d\.?|sport|abbonamento|iscrizione/i
Importo: /€?\s*(\d+[.,]\d{2})|(\d+[.,]\d{2})\s*€/
Periodo: /dal\s*(\d{2}[\/]\d{2}[\/]\d{4})\s*al/i
```

### Asilo Nido
```regex
Keywords: /asilo|nido|retta|scuola\s*materna/i
Importo: /retta[:\s]*€?\s*(\d+[.,]\d{2})/i
Mese: /mese\s*di\s*(\w+)\s*(\d{4})/i
```

### Bonifico Ristrutturazione
```regex
Keywords: /bonifico|ristrutturazione|bonus\s*casa|detrazione/i
Importo: /importo[:\s]*€?\s*(\d+[.,]\d{2})/i
Causale: /causale[:\s]*(.+)/i
```

## Performance Mobile (<5sec)

### Ottimizzazioni Obbligatorie

1. **Resize prima di OCR**
```typescript
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

function resizeForOCR(canvas: HTMLCanvasElement): void {
  const ratio = Math.min(MAX_WIDTH / canvas.width, MAX_HEIGHT / canvas.height);
  if (ratio < 1) {
    canvas.width *= ratio;
    canvas.height *= ratio;
  }
}
```

2. **Web Worker per non bloccare UI**
```typescript
// ocr.worker.ts
import Tesseract from 'tesseract.js';

self.onmessage = async (e: MessageEvent<ImageData>) => {
  const result = await Tesseract.recognize(e.data, 'ita', {
    logger: (m) => self.postMessage({ type: 'progress', data: m.progress })
  });
  self.postMessage({ type: 'result', data: result });
};
```

3. **Cache traineddata**
```typescript
// Pre-load italiano traineddata on app init
await Tesseract.createWorker('ita', 1, {
  cachePath: './tessdata',
  cacheMethod: 'write',
});
```

## Formato Risposta Skill

Per OGNI task OCR, rispondi cosi:

```
## Analisi
[Cosa sto processando: tipo file, dimensioni, qualita stimata]

## Pre-processing Applicato
- Resize: [da XxY a XxY]
- Contrast: [valore]
- Threshold: [applicato/no]
- Rotation: [gradi corretti]

## Output JSON
```json
{
  "success": true/false,
  ...
}
```

## Prossimo Step
[Es: "Passa output a Detrazioni Matcher" o "Richiedi nuova foto"]

## Debug (se errore)
[Problema identificato + soluzione suggerita]
```

## Integrazione con Altre Skills

Dopo OCR success, passa automaticamente a:
- **Skill 3 (Detrazioni Matcher)**: se tipoSpesa riconosciuto
- **Code Vibe Expert**: se serve implementare nuovo pattern

```typescript
// Flow automatico
const ocrResult = await runOCR(image);
if (ocrResult.success && ocrResult.tipoSpesa !== 'altro') {
  // Passa a matcher
  const detrazione = await matchDetrazione(ocrResult);
}
```

## Disclaimer

> OCR indicativo - verifica sempre scontrino originale per CAF/commercialista.
> DEDOTTO.ai non sostituisce consulenza fiscale professionale.

## Test Self-Check

Usa questi esempi per validare implementazione:

| Input | Output Atteso |
|-------|---------------|
| "Farmacia Rossi - Paracetamolo 200,00 € - 15/12/2025" | medicine, 200.00, 2025-12-15 |
| "ASD Palestra Fit - Abbonamento annuale 450€" | palestra, 450.00, null |
| "Asilo Nido Arcobaleno - Retta gennaio 320,00€" | asilo, 320.00, null |
| [immagine completamente nera] | success:false, "Immagine non leggibile" |
