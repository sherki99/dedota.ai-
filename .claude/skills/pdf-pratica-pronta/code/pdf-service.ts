/**
 * PDF Service - DEDOTTO.ai
 * Generazione PDF "Pratica Pronta" professionale
 */

import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';

// ============================================
// TYPES
// ============================================

export interface DetrazioneInput {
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

export interface PDFOptions {
  nomeUtente?: string;
  codiceFiscale?: string;
  annoFiscale?: number;
  includiIstruzioni?: boolean;
  lingua?: 'it' | 'en';
}

export interface PDFResult {
  success: boolean;
  base64: string;
  filename: string;
  totaleSpeso: number;
  totaleRecuperabile: number;
  numeroDetrazioni: number;
  numeroPagine: number;
  dimensioneKB: number;
  error?: string;
}

// ============================================
// CONSTANTS
// ============================================

const COLORS = {
  primary: rgb(0.15, 0.38, 0.85),      // Blu DEDOTTO
  success: rgb(0.13, 0.55, 0.13),       // Verde
  danger: rgb(0.8, 0.1, 0.1),           // Rosso
  warning: rgb(1, 0.8, 0),              // Giallo
  warningBg: rgb(1, 0.95, 0.8),         // Giallo chiaro
  gray: rgb(0.95, 0.95, 0.95),          // Grigio chiaro
  grayDark: rgb(0.4, 0.4, 0.4),         // Grigio scuro
  grayMedium: rgb(0.6, 0.6, 0.6),       // Grigio medio
  white: rgb(1, 1, 1),
  black: rgb(0, 0, 0),
};

const RIGO_730_MAP: Record<string, string> = {
  medicine: 'Quadro E, righi E1-E5',
  medico: 'Quadro E, righi E1-E5',
  palestra: 'Quadro E, rigo E8 cod.16',
  asilo: 'Quadro E, rigo E8 cod.33',
  ristrutturazione: 'Quadro E, righi E41-E43',
  bonifico: 'Quadro E, righi E41-E43',
  veterinario: 'Quadro E, rigo E8 cod.29',
  trasporti: 'Quadro E, rigo E8 cod.40',
  mutuo: 'Quadro E, rigo E7',
  assicurazione: 'Quadro E, rigo E8 cod.36',
  universita: 'Quadro E, rigo E8 cod.13',
  affitto: 'Quadro E, righi E71-E72',
  bonus_figli: 'Assegno Unico INPS',
  altro: 'Da verificare con CAF',
};

// ============================================
// MAIN FUNCTION
// ============================================

export async function generatePraticaProntaPDF(
  detrazioni: DetrazioneInput[],
  options: PDFOptions = {}
): Promise<PDFResult> {
  try {
    const {
      nomeUtente,
      codiceFiscale,
      annoFiscale = 2026,
      includiIstruzioni = true,
    } = options;

    // Create document
    const doc = await PDFDocument.create();
    doc.setTitle('Pratica Pronta - DEDOTTO.ai');
    doc.setAuthor('DEDOTTO.ai');
    doc.setSubject(`Stima Detrazioni IRPEF ${annoFiscale}`);
    doc.setCreator('DEDOTTO.ai PDF Generator');

    // Add page
    const page = doc.addPage([595.28, 841.89]); // A4 in points
    const { width, height } = page.getSize();

    // Embed fonts
    const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
    const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
    const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique);

    // Margins
    const margin = 50;
    const contentWidth = width - (margin * 2);
    let y = height - margin;

    // ========== HEADER ==========
    y = drawHeader(page, fontBold, fontRegular, y, margin, annoFiscale);

    // ========== USER INFO ==========
    if (nomeUtente || codiceFiscale) {
      y = drawUserInfo(page, fontRegular, y, margin, { nomeUtente, codiceFiscale });
    }

    // ========== DETRAZIONI TABLE ==========
    const { newY, totaleSpeso, totaleRecuperabile } = drawDetrazioniTable(
      page,
      fontBold,
      fontRegular,
      detrazioni,
      y - 30,
      margin,
      contentWidth
    );
    y = newY;

    // ========== ISTRUZIONI 730 ==========
    if (includiIstruzioni && y > 250) {
      y = drawIstruzioni730(page, fontBold, fontRegular, y - 30, margin, annoFiscale);
    }

    // ========== DISCLAIMER ==========
    drawDisclaimer(page, fontBold, fontItalic, margin, contentWidth);

    // ========== FOOTER ==========
    drawFooter(page, fontRegular, margin, width);

    // Generate PDF bytes
    const pdfBytes = await doc.save();
    const base64 = uint8ArrayToBase64(pdfBytes);

    // Generate filename
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `pratica-dedotto-${dateStr}.pdf`;

    return {
      success: true,
      base64,
      filename,
      totaleSpeso,
      totaleRecuperabile,
      numeroDetrazioni: detrazioni.length,
      numeroPagine: 1,
      dimensioneKB: Math.round(pdfBytes.length / 1024),
    };

  } catch (error) {
    console.error('[PDF Generation Error]:', error);
    return {
      success: false,
      base64: '',
      filename: '',
      totaleSpeso: 0,
      totaleRecuperabile: 0,
      numeroDetrazioni: 0,
      numeroPagine: 0,
      dimensioneKB: 0,
      error: error instanceof Error ? error.message : 'Errore generazione PDF',
    };
  }
}

// ============================================
// DRAWING FUNCTIONS
// ============================================

function drawHeader(
  page: PDFPage,
  fontBold: PDFFont,
  fontRegular: PDFFont,
  y: number,
  margin: number,
  annoFiscale: number
): number {
  // Title
  page.drawText('PRATICA PRONTA', {
    x: margin,
    y,
    size: 26,
    font: fontBold,
    color: COLORS.primary,
  });

  y -= 28;

  // Subtitle
  page.drawText(`DEDOTTO.ai - Stima Detrazioni IRPEF ${annoFiscale}`, {
    x: margin,
    y,
    size: 12,
    font: fontRegular,
    color: COLORS.grayDark,
  });

  y -= 18;

  // Date
  const dataGenerazione = new Date().toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  page.drawText(`Generato il: ${dataGenerazione}`, {
    x: margin,
    y,
    size: 10,
    font: fontRegular,
    color: COLORS.grayMedium,
  });

  // Horizontal line
  y -= 15;
  page.drawLine({
    start: { x: margin, y },
    end: { x: 595.28 - margin, y },
    thickness: 1,
    color: COLORS.primary,
  });

  return y;
}

function drawUserInfo(
  page: PDFPage,
  fontRegular: PDFFont,
  y: number,
  margin: number,
  options: { nomeUtente?: string; codiceFiscale?: string }
): number {
  y -= 25;

  if (options.nomeUtente) {
    page.drawText(`Contribuente: ${options.nomeUtente}`, {
      x: margin,
      y,
      size: 10,
      font: fontRegular,
    });
    y -= 15;
  }

  if (options.codiceFiscale) {
    page.drawText(`Codice Fiscale: ${options.codiceFiscale}`, {
      x: margin,
      y,
      size: 10,
      font: fontRegular,
    });
    y -= 15;
  }

  return y;
}

function drawDetrazioniTable(
  page: PDFPage,
  fontBold: PDFFont,
  fontRegular: PDFFont,
  detrazioni: DetrazioneInput[],
  y: number,
  margin: number,
  contentWidth: number
): { newY: number; totaleSpeso: number; totaleRecuperabile: number } {
  // Section title
  page.drawText('RIEPILOGO DETRAZIONI', {
    x: margin,
    y,
    size: 14,
    font: fontBold,
    color: COLORS.primary,
  });

  y -= 25;

  // Table dimensions
  const colWidths = [100, 80, 95, 55, 165];
  const tableWidth = colWidths.reduce((a, b) => a + b, 0);
  const rowHeight = 22;

  // Header row
  page.drawRectangle({
    x: margin,
    y: y - 5,
    width: tableWidth,
    height: rowHeight,
    color: COLORS.primary,
  });

  const headers = ['Categoria', 'Speso €', 'Recuperabile €', 'Aliquota', 'Rigo 730'];
  let x = margin;

  headers.forEach((header, i) => {
    page.drawText(header, {
      x: x + 5,
      y: y + 2,
      size: 9,
      font: fontBold,
      color: COLORS.white,
    });
    x += colWidths[i];
  });

  y -= rowHeight + 3;

  // Data rows
  let totaleSpeso = 0;
  let totaleRecuperabile = 0;

  detrazioni.forEach((d, index) => {
    const isEven = index % 2 === 0;
    const bgColor = d.flagVerifica ? COLORS.warningBg : (isEven ? COLORS.gray : COLORS.white);

    // Row background
    page.drawRectangle({
      x: margin,
      y: y - 5,
      width: tableWidth,
      height: rowHeight,
      color: bgColor,
    });

    x = margin;

    // Categoria
    const categoria = d.detrazione.charAt(0).toUpperCase() + d.detrazione.slice(1);
    page.drawText(categoria, {
      x: x + 5, y: y + 2, size: 9, font: fontBold,
    });
    x += colWidths[0];

    // Speso
    page.drawText(formatCurrency(d.importoSpeso), {
      x: x + 5, y: y + 2, size: 9, font: fontRegular,
    });
    x += colWidths[1];

    // Recuperabile
    page.drawText(formatCurrency(d.recuperabile), {
      x: x + 5, y: y + 2, size: 10, font: fontBold, color: COLORS.success,
    });
    x += colWidths[2];

    // Aliquota
    page.drawText(`${Math.round(d.aliquotaApplicata * 100)}%`, {
      x: x + 5, y: y + 2, size: 9, font: fontRegular,
    });
    x += colWidths[3];

    // Rigo 730
    const rigo = RIGO_730_MAP[d.detrazione.toLowerCase()] || 'Verificare';
    const rigoText = d.flagVerifica ? `⚠ ${rigo}` : rigo;
    page.drawText(rigoText.substring(0, 28), {
      x: x + 5, y: y + 2, size: 8, font: fontRegular,
      color: d.flagVerifica ? COLORS.danger : COLORS.grayDark,
    });

    totaleSpeso += d.importoSpeso;
    totaleRecuperabile += d.recuperabile;
    y -= rowHeight;
  });

  // Total row
  y -= 5;
  page.drawRectangle({
    x: margin,
    y: y - 8,
    width: tableWidth,
    height: rowHeight + 6,
    color: rgb(0.9, 0.97, 0.9),
    borderColor: COLORS.success,
    borderWidth: 2,
  });

  x = margin;
  page.drawText('TOTALE', {
    x: x + 5, y: y, size: 11, font: fontBold,
  });
  x += colWidths[0];

  page.drawText(formatCurrency(totaleSpeso), {
    x: x + 5, y: y, size: 10, font: fontBold,
  });
  x += colWidths[1];

  page.drawText(formatCurrency(totaleRecuperabile), {
    x: x + 5, y: y, size: 13, font: fontBold, color: COLORS.success,
  });

  return {
    newY: y - rowHeight - 10,
    totaleSpeso,
    totaleRecuperabile,
  };
}

function drawIstruzioni730(
  page: PDFPage,
  fontBold: PDFFont,
  fontRegular: PDFFont,
  y: number,
  margin: number,
  annoFiscale: number
): number {
  page.drawText(`ISTRUZIONI PER MODELLO 730/${annoFiscale}`, {
    x: margin,
    y,
    size: 12,
    font: fontBold,
    color: COLORS.primary,
  });

  y -= 20;

  const istruzioni = [
    '• Spese sanitarie/Medicine: Quadro E, righi E1-E5 → Detrazione 19% oltre franchigia 129,11€',
    '• Ristrutturazioni edilizie: Quadro E, righi E41-E43 → Detrazione 50% in 10 rate annuali',
    '• Asilo Nido: Quadro E, rigo E8 codice 33 → Max 632€ (fino a 3.600€ con ISEE basso)',
    '• Sport figli 5-18 anni: Quadro E, rigo E8 codice 16 → 19% su max 210€ per figlio',
    '• Spese veterinarie: Quadro E, rigo E8 codice 29 → 19% oltre franchigia 129,11€ (max 550€)',
    '',
    '⚠ IMPORTANTE: Conservare e portare scontrini/fatture ORIGINALI al CAF per verifica',
  ];

  istruzioni.forEach(line => {
    if (line === '') {
      y -= 8;
    } else {
      page.drawText(line, {
        x: margin,
        y,
        size: 9,
        font: line.startsWith('⚠') ? fontBold : fontRegular,
        color: line.startsWith('⚠') ? COLORS.danger : COLORS.grayDark,
      });
      y -= 14;
    }
  });

  return y;
}

function drawDisclaimer(
  page: PDFPage,
  fontBold: PDFFont,
  fontItalic: PDFFont,
  margin: number,
  contentWidth: number
): void {
  const disclaimerY = 120;

  // Background box
  page.drawRectangle({
    x: margin,
    y: disclaimerY - 5,
    width: contentWidth,
    height: 75,
    color: rgb(0.98, 0.98, 0.98),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 1,
  });

  let y = disclaimerY + 55;

  page.drawText('DISCLAIMER', {
    x: margin + 10,
    y,
    size: 9,
    font: fontBold,
    color: COLORS.grayDark,
  });

  y -= 14;

  const disclaimerLines = [
    'Documento puramente informativo e indicativo - NON sostituisce consulenza di CAF o commercialista.',
    'Calcoli approssimativi basati su normativa IRPEF aggiornata a gennaio 2026 - verificare sempre.',
    'Dati elaborati localmente e trattati secondo GDPR - cancellati automaticamente dopo generazione.',
    'DEDOTTO.ai non assume alcuna responsabilità per errori, omissioni o mancati recuperi fiscali.',
  ];

  disclaimerLines.forEach(line => {
    page.drawText(line, {
      x: margin + 10,
      y,
      size: 7,
      font: fontItalic,
      color: COLORS.grayMedium,
    });
    y -= 11;
  });
}

function drawFooter(
  page: PDFPage,
  fontRegular: PDFFont,
  margin: number,
  pageWidth: number
): void {
  const footerY = 30;

  page.drawLine({
    start: { x: margin, y: footerY + 15 },
    end: { x: pageWidth - margin, y: footerY + 15 },
    thickness: 0.5,
    color: COLORS.gray,
  });

  page.drawText('Generato da DEDOTTO.ai | dedotto.ai | Per uso personale', {
    x: margin,
    y: footerY,
    size: 8,
    font: fontRegular,
    color: COLORS.grayMedium,
  });

  page.drawText('Pagina 1 di 1', {
    x: pageWidth - margin - 60,
    y: footerY,
    size: 8,
    font: fontRegular,
    color: COLORS.grayMedium,
  });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatCurrency(value: number): string {
  return value.toLocaleString('it-IT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// ============================================
// EXPORT FOR API ROUTE
// ============================================

export default generatePraticaProntaPDF;
