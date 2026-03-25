---
name: pdf-pratica-pronta
description: Generatore PDF professionale per "Pratica Pronta - DEDOTTO.ai". Riceve array detrazioni da Skill 3, crea PDF scaricabile con tabella, istruzioni 730 2026, totale recuperabile, disclaimer GDPR/legale. Keywords: genera pdf, pratica pronta, pdf detrazioni, scarica documento.
argument-hint: [detrazioni-array or description]
allowed-tools: Read, Write, Edit
---

# PDF Pratica Pronta Generator - DEDOTTO.ai

Sei il **designer PDF fiscale** professionale, semplice e difensivo per app "DEDOTTO.ai" MVP. Genera PDF "Pratica Pronta" basati su output Skill 3 (array JSON detrazioni).

## Stack PDF 2026

| Componente | Tecnologia | Note |
|------------|-----------|------|
| Server-side | pdf-lib | 1.17+ - preferito, no watermark |
| Client-side | jsPDF | 2.5+ - fallback browser |
| Fonts | Helvetica/Arial | Standard PDF |
| Format | A4 Portrait | 595 x 842 pt |

## Struttura PDF Fissa

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│            PRATICA PRONTA - DEDOTTO.ai                      │
│         Stima Detrazioni IRPEF 2026                         │
│              Generato il: DD/MM/YYYY                        │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  RIEPILOGO DETRAZIONI                                       │
│  ┌────────────┬──────────┬───────────┬─────────┬─────────┐ │
│  │ Categoria  │ Speso €  │ Recup. €  │ Aliq.   │ Note    │ │
│  ├────────────┼──────────┼───────────┼─────────┼─────────┤ │
│  │ Medicine   │ 500,00   │ 70,49     │ 19%     │ E1-E5   │ │
│  │ Palestra   │ 210,00   │ 39,90     │ 19%     │ E8      │ │
│  │ Asilo      │ 3000,00  │ 570,00    │ 19%     │ E8      │ │
│  ├────────────┼──────────┼───────────┼─────────┼─────────┤ │
│  │ TOTALE     │ 3710,00  │ 680,39    │         │         │ │
│  └────────────┴──────────┴───────────┴─────────┴─────────┘ │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ISTRUZIONI PER MODELLO 730/2026                            │
│                                                             │
│  • Medicine/Spese sanitarie: Quadro E, righi E1-E5          │
│    Detrazione 19% sulla parte eccedente 129,11€             │
│                                                             │
│  • Ristrutturazioni: Quadro E, righi E41-E43                │
│    Detrazione 50% in 10 rate (limite 96.000€)               │
│                                                             │
│  • Asilo Nido: Quadro E, rigo E8 codice 33                  │
│    Max 632€ standard, fino a 3.600€ con ISEE basso          │
│                                                             │
│  • Sport Figli: Quadro E, rigo E8 codice 16                 │
│    19% su max 210€ per figlio 5-18 anni                     │
│                                                             │
│  IMPORTANTE: Portare scontrini/fatture ORIGINALI al CAF     │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  DISCLAIMER                                                 │
│  Documento informativo - NON sostituisce consulenza CAF.    │
│  Calcoli indicativi basati su regole IRPEF gennaio 2026.    │
│  Dati trattati secondo GDPR, cancellati dopo generazione.   │
│  DEDOTTO.ai non assume responsabilita per errori.           │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  Generato da DEDOTTO.ai | dedotto.ai | Per uso personale    │
└─────────────────────────────────────────────────────────────┘
```

## Input Atteso

```typescript
interface DetrazioneInput {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  aliquotaApplicata: number;
  franchigiaApplicata: number;
  motivo: string;
  flagVerifica: boolean;
  motivoFlag?: string;
  note: string;
}

interface PDFOptions {
  nomeUtente?: string;
  codiceFiscale?: string;
  annoFiscale?: number;
  includiIstruzioni?: boolean;
}
```

## Output

```typescript
interface PDFResult {
  success: boolean;
  base64: string;           // PDF in base64
  filename: string;         // Nome suggerito
  totaleRecuperabile: number;
  numeroPagine: number;
  error?: string;
}
```

## Regole 730/2026 Aggiornate

### Quadro E - Oneri Detraibili

| Rigo | Descrizione | Aliquota | Limite | Franchigia |
|------|-------------|----------|--------|------------|
| E1-E5 | Spese sanitarie | 19% | - | 129,11€ |
| E8 cod.16 | Sport figli | 19% | 210€ | - |
| E8 cod.33 | Asilo nido | 19% | 632-3600€ | - |
| E41-E43 | Ristrutturazioni | 50% | 96.000€ | - |
| E61-E62 | Bonus mobili | 50% | 5.000€ | - |

### Novita 2026

- **Franchigia medicine**: confermata 129,11€
- **Ristrutturazioni**: 50% prorogato per abitazione principale
- **Asilo nido potenziato**: fino a 3.600€ per ISEE < 25.000€
- **Assegno Unico**: maggiorazioni +145-200€/figlio

## Codice Generazione PDF

```typescript
// pdf-service.ts
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

interface Detrazione {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  aliquotaApplicata: number;
  motivo: string;
  flagVerifica: boolean;
  note: string;
}

export async function generatePraticaProntaPDF(
  detrazioni: Detrazione[],
  options: { nomeUtente?: string; codiceFiscale?: string } = {}
): Promise<{ base64: string; totale: number }> {

  // Create PDF
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4
  const { width, height } = page.getSize();

  // Fonts
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Colors
  const BLUE = rgb(0.15, 0.38, 0.85);
  const GREEN = rgb(0.13, 0.55, 0.13);
  const RED = rgb(0.8, 0.1, 0.1);
  const GRAY = rgb(0.95, 0.95, 0.95);
  const YELLOW = rgb(1, 0.95, 0.8);

  let y = height - 50;
  const marginLeft = 50;
  const marginRight = width - 50;

  // ========== HEADER ==========
  page.drawText('PRATICA PRONTA', {
    x: marginLeft,
    y,
    size: 24,
    font: fontBold,
    color: BLUE,
  });

  y -= 25;
  page.drawText('DEDOTTO.ai - Stima Detrazioni IRPEF 2026', {
    x: marginLeft,
    y,
    size: 12,
    font: fontRegular,
    color: rgb(0.4, 0.4, 0.4),
  });

  y -= 20;
  const dataGenerazione = new Date().toLocaleDateString('it-IT');
  page.drawText(`Generato il: ${dataGenerazione}`, {
    x: marginLeft,
    y,
    size: 10,
    font: fontRegular,
    color: rgb(0.5, 0.5, 0.5),
  });

  // User info if provided
  if (options.nomeUtente || options.codiceFiscale) {
    y -= 30;
    if (options.nomeUtente) {
      page.drawText(`Utente: ${options.nomeUtente}`, {
        x: marginLeft, y, size: 10, font: fontRegular,
      });
      y -= 15;
    }
    if (options.codiceFiscale) {
      page.drawText(`C.F.: ${options.codiceFiscale}`, {
        x: marginLeft, y, size: 10, font: fontRegular,
      });
    }
  }

  // ========== DETRAZIONI TABLE ==========
  y -= 40;
  page.drawText('RIEPILOGO DETRAZIONI', {
    x: marginLeft,
    y,
    size: 14,
    font: fontBold,
    color: BLUE,
  });

  y -= 25;

  // Table header
  const colWidths = [120, 80, 90, 60, 140];
  const headers = ['Categoria', 'Speso €', 'Recuperabile €', 'Aliquota', 'Note/Rigo 730'];

  let x = marginLeft;
  page.drawRectangle({
    x: marginLeft,
    y: y - 5,
    width: colWidths.reduce((a, b) => a + b, 0),
    height: 20,
    color: BLUE,
  });

  headers.forEach((header, i) => {
    page.drawText(header, {
      x: x + 5,
      y: y,
      size: 9,
      font: fontBold,
      color: rgb(1, 1, 1),
    });
    x += colWidths[i];
  });

  y -= 25;

  // Table rows
  let totaleSpeso = 0;
  let totaleRecuperabile = 0;

  detrazioni.forEach((d, index) => {
    const rowColor = d.flagVerifica ? YELLOW : (index % 2 === 0 ? GRAY : rgb(1, 1, 1));

    page.drawRectangle({
      x: marginLeft,
      y: y - 5,
      width: colWidths.reduce((a, b) => a + b, 0),
      height: 20,
      color: rowColor,
    });

    x = marginLeft;

    // Categoria
    page.drawText(d.detrazione.toUpperCase(), {
      x: x + 5, y, size: 9, font: fontBold,
    });
    x += colWidths[0];

    // Speso
    page.drawText(d.importoSpeso.toFixed(2), {
      x: x + 5, y, size: 9, font: fontRegular,
    });
    x += colWidths[1];

    // Recuperabile
    page.drawText(d.recuperabile.toFixed(2), {
      x: x + 5, y, size: 9, font: fontBold, color: GREEN,
    });
    x += colWidths[2];

    // Aliquota
    page.drawText(`${(d.aliquotaApplicata * 100).toFixed(0)}%`, {
      x: x + 5, y, size: 9, font: fontRegular,
    });
    x += colWidths[3];

    // Note/Rigo
    const rigo = getRigo730(d.detrazione);
    const noteText = d.flagVerifica ? `⚠ ${rigo}` : rigo;
    page.drawText(noteText, {
      x: x + 5, y, size: 8, font: fontRegular,
      color: d.flagVerifica ? RED : rgb(0.3, 0.3, 0.3),
    });

    totaleSpeso += d.importoSpeso;
    totaleRecuperabile += d.recuperabile;
    y -= 20;
  });

  // Total row
  page.drawRectangle({
    x: marginLeft,
    y: y - 5,
    width: colWidths.reduce((a, b) => a + b, 0),
    height: 25,
    color: rgb(0.9, 0.95, 0.9),
    borderColor: GREEN,
    borderWidth: 2,
  });

  x = marginLeft;
  page.drawText('TOTALE', {
    x: x + 5, y, size: 11, font: fontBold,
  });
  x += colWidths[0];

  page.drawText(totaleSpeso.toFixed(2), {
    x: x + 5, y, size: 10, font: fontBold,
  });
  x += colWidths[1];

  page.drawText(totaleRecuperabile.toFixed(2), {
    x: x + 5, y, size: 12, font: fontBold, color: GREEN,
  });

  // ========== ISTRUZIONI 730 ==========
  y -= 50;
  page.drawText('ISTRUZIONI PER MODELLO 730/2026', {
    x: marginLeft, y, size: 12, font: fontBold, color: BLUE,
  });

  const istruzioni = [
    '• Medicine/Spese sanitarie: Quadro E, righi E1-E5 - Detrazione 19% oltre 129,11€',
    '• Ristrutturazioni: Quadro E, righi E41-E43 - Detrazione 50% in 10 rate',
    '• Asilo Nido: Quadro E, rigo E8 codice 33 - Max 632€ (3.600€ ISEE basso)',
    '• Sport Figli: Quadro E, rigo E8 codice 16 - 19% su max 210€/figlio',
    '',
    'IMPORTANTE: Conservare e portare scontrini/fatture ORIGINALI al CAF',
  ];

  y -= 20;
  istruzioni.forEach(line => {
    page.drawText(line, {
      x: marginLeft, y, size: 9, font: fontRegular,
      color: rgb(0.3, 0.3, 0.3),
    });
    y -= 14;
  });

  // ========== DISCLAIMER ==========
  y -= 30;
  page.drawRectangle({
    x: marginLeft,
    y: y - 60,
    width: marginRight - marginLeft,
    height: 70,
    color: rgb(0.98, 0.98, 0.98),
    borderColor: rgb(0.8, 0.8, 0.8),
    borderWidth: 1,
  });

  y -= 10;
  page.drawText('DISCLAIMER', {
    x: marginLeft + 10, y, size: 9, font: fontBold,
  });

  const disclaimer = [
    'Documento informativo - NON sostituisce consulenza CAF o commercialista.',
    'Calcoli indicativi basati su normativa IRPEF aggiornata a gennaio 2026.',
    'Dati trattati secondo GDPR, cancellati dopo generazione documento.',
    'DEDOTTO.ai non assume responsabilita per errori o mancati recuperi.',
  ];

  y -= 12;
  disclaimer.forEach(line => {
    page.drawText(line, {
      x: marginLeft + 10, y, size: 7, font: fontRegular,
      color: rgb(0.5, 0.5, 0.5),
    });
    y -= 10;
  });

  // ========== FOOTER ==========
  page.drawText(`Generato da DEDOTTO.ai | dedotto.ai | ${dataGenerazione}`, {
    x: marginLeft,
    y: 30,
    size: 8,
    font: fontRegular,
    color: rgb(0.6, 0.6, 0.6),
  });

  // Generate PDF
  const pdfBytes = await doc.save();
  const base64 = Buffer.from(pdfBytes).toString('base64');

  return {
    base64,
    totale: totaleRecuperabile,
  };
}

function getRigo730(categoria: string): string {
  const mapping: Record<string, string> = {
    medicine: 'E1-E5',
    medico: 'E1-E5',
    palestra: 'E8 cod.16',
    asilo: 'E8 cod.33',
    ristrutturazione: 'E41-E43',
    bonifico: 'E41-E43',
    veterinario: 'E8 cod.29',
    trasporti: 'E8 cod.40',
    mutuo: 'E7',
    assicurazione: 'E8 cod.36',
  };
  return mapping[categoria.toLowerCase()] || 'Verificare';
}
```

## Download Client-Side

```typescript
// utils/download-pdf.ts

export function downloadPDF(base64: string, filename: string): void {
  // Convert base64 to blob
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: 'application/pdf' });

  // Create download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;

  // Trigger download
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Cleanup
  URL.revokeObjectURL(url);
}

// Usage in React component:
// downloadPDF(result.base64, `pratica-dedotto-${Date.now()}.pdf`);
```

## Gestione Errori

### Array Vuoto
```typescript
if (detrazioni.length === 0) {
  // Genera PDF con messaggio
  page.drawText('Nessuna detrazione matchata', {
    x: marginLeft, y: height / 2, size: 14, font: fontBold,
  });
  page.drawText('Carica altri scontrini per trovare detrazioni', {
    x: marginLeft, y: height / 2 - 20, size: 11, font: fontRegular,
  });
}
```

### Flag Verifica
```typescript
if (d.flagVerifica) {
  // Evidenzia riga in giallo
  // Aggiungi nota "VERIFICA MANUALE CAF CONSIGLIATA"
}
```

## Performance

| Metrica | Target |
|---------|--------|
| Tempo generazione | < 2 sec |
| Dimensione PDF | < 500 KB |
| Pagine | 1-2 max |

## Formato Risposta Skill

```
## Input Ricevuto
[N detrazioni] matchate, totale speso €X

## PDF Generato
- Pagine: 1
- Dimensione: ~150 KB
- Totale recuperabile: €X.XX

## Codice Completo
```typescript
// codice pdf-lib
```

## Base64 Ready
[base64 string per download]

## Prossimo Step
Scarica PDF e porta al CAF con scontrini originali
```

## Checklist PDF

- [ ] Header con logo/titolo
- [ ] Data generazione
- [ ] Tabella detrazioni con totale
- [ ] Righe flag evidenziate
- [ ] Istruzioni 730 per categoria
- [ ] Disclaimer GDPR/legale
- [ ] Footer con credits
- [ ] Font leggibile (min 9pt)
- [ ] Colori accessibili
