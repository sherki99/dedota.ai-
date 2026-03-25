# Template PDF "Pratica Pronta"

## Struttura Documento

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   [LOGO DEDOTTO.AI]                                         │
│                                                             │
│   RIEPILOGO DETRAZIONI IRPEF 2026                          │
│   Documento generato il: [DATA]                             │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   DATI CONTRIBUENTE                                         │
│   Codice Fiscale: [CF_PLACEHOLDER]                          │
│   Anno fiscale: 2026                                        │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   DETRAZIONI INDIVIDUATE                                    │
│                                                             │
│   ┌─────────────────┬──────────┬───────────┬───────────┐   │
│   │ Categoria       │ Importo  │ Detraz.   │ Risparmio │   │
│   ├─────────────────┼──────────┼───────────┼───────────┤   │
│   │ [CATEGORIA_1]   │ [IMP_1]  │ [DET_1]   │ [RISP_1]  │   │
│   │ [CATEGORIA_2]   │ [IMP_2]  │ [DET_2]   │ [RISP_2]  │   │
│   │ ...             │ ...      │ ...       │ ...       │   │
│   ├─────────────────┼──────────┼───────────┼───────────┤   │
│   │ TOTALE          │          │           │ [TOTALE]  │   │
│   └─────────────────┴──────────┴───────────┴───────────┘   │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   DOCUMENTI ANALIZZATI                                      │
│   • Scontrino farmacia del [DATA_1] - €[IMP_1]             │
│   • Ricevuta asilo del [DATA_2] - €[IMP_2]                 │
│   • ...                                                     │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   NOTE IMPORTANTI                                           │
│   • Questo documento è puramente informativo                │
│   • Conservare gli originali per eventuale controllo        │
│   • Consultare un commercialista per casi complessi         │
│   • Dati elaborati localmente, non trasmessi a terzi        │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Generato da DEDOTTO.ai - dedotto.ai                       │
│   Non costituisce consulenza fiscale                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Codice pdf-lib per Generazione

```typescript
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

interface DetrazioneSummary {
  categoria: string;
  importoSpesa: number;
  percentualeDetrazione: number;
  risparmio: number;
}

interface PraticaData {
  codiceFiscale: string;
  dataGenerazione: Date;
  detrazioni: DetrazioneSummary[];
  documentiAnalizzati: { descrizione: string; data: string; importo: number }[];
}

export async function generaPraticaPDF(data: PraticaData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const { width, height } = page.getSize();
  let y = height - 50;

  // Header
  page.drawText('DEDOTTO.AI', {
    x: 50, y,
    size: 24,
    font: fontBold,
    color: rgb(0.2, 0.4, 0.8),
  });

  y -= 30;
  page.drawText('RIEPILOGO DETRAZIONI IRPEF 2026', {
    x: 50, y,
    size: 16,
    font: fontBold,
  });

  y -= 20;
  page.drawText(`Generato il: ${data.dataGenerazione.toLocaleDateString('it-IT')}`, {
    x: 50, y,
    size: 10,
    font,
    color: rgb(0.5, 0.5, 0.5),
  });

  // Dati contribuente
  y -= 40;
  page.drawText('DATI CONTRIBUENTE', {
    x: 50, y,
    size: 12,
    font: fontBold,
  });

  y -= 20;
  page.drawText(`Codice Fiscale: ${data.codiceFiscale || '[Da compilare]'}`, {
    x: 50, y,
    size: 11,
    font,
  });

  // Tabella detrazioni
  y -= 40;
  page.drawText('DETRAZIONI INDIVIDUATE', {
    x: 50, y,
    size: 12,
    font: fontBold,
  });

  // ... continua con tabella e footer

  const pdfBytes = await doc.save();
  return pdfBytes;
}
```

## Colori Brand

```typescript
const COLORS = {
  primary: rgb(0.2, 0.4, 0.8),    // Blu DEDOTTO
  secondary: rgb(0.1, 0.7, 0.4),  // Verde risparmio
  text: rgb(0.1, 0.1, 0.1),       // Nero testo
  muted: rgb(0.5, 0.5, 0.5),      // Grigio secondario
  success: rgb(0.2, 0.7, 0.3),    // Verde conferma
  warning: rgb(0.9, 0.6, 0.1),    // Arancio attenzione
};
```
