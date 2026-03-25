// ============================================
// PDF Service - DEDOTTO.ai
// Pratica Pronta PDF Generator
// ============================================

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import type { Detrazione, PDFResult, Warning } from '@/types';

// ============================================
// CONFIGURATION
// ============================================

const PDF_CONFIG = {
  pageWidth: 595,  // A4
  pageHeight: 842,
  marginLeft: 50,
  marginRight: 545,
  marginTop: 50,
};

// Colors
const COLORS = {
  blue: rgb(0.15, 0.38, 0.85),
  green: rgb(0.13, 0.55, 0.13),
  red: rgb(0.8, 0.1, 0.1),
  gray: rgb(0.95, 0.95, 0.95),
  yellow: rgb(1, 0.95, 0.8),
  white: rgb(1, 1, 1),
  darkGray: rgb(0.3, 0.3, 0.3),
  lightGray: rgb(0.6, 0.6, 0.6),
};

// ============================================
// MAIN PDF GENERATOR
// ============================================

export async function generatePDF(
  detrazioni: Detrazione[],
  options: { nomeUtente?: string; codiceFiscale?: string; warnings?: Warning[] } = {}
): Promise<PDFResult> {
  console.log(`[PDF] Generating PDF for ${detrazioni.length} detrazioni...`);

  try {
    const doc = await PDFDocument.create();
    const page = doc.addPage([PDF_CONFIG.pageWidth, PDF_CONFIG.pageHeight]);
    const { width, height } = page.getSize();

    // Embed fonts
    const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
    const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

    let y = height - PDF_CONFIG.marginTop;
    const marginLeft = PDF_CONFIG.marginLeft;

    // ========== HEADER ==========
    page.drawText('PRATICA PRONTA', {
      x: marginLeft,
      y,
      size: 24,
      font: fontBold,
      color: COLORS.blue,
    });

    y -= 25;
    page.drawText('DEDOTTO.ai - Stima Detrazioni IRPEF 2026', {
      x: marginLeft,
      y,
      size: 12,
      font: fontRegular,
      color: COLORS.darkGray,
    });

    y -= 18;
    const dataGenerazione = new Date().toLocaleDateString('it-IT');
    page.drawText(`Generato il: ${dataGenerazione}`, {
      x: marginLeft,
      y,
      size: 10,
      font: fontRegular,
      color: COLORS.lightGray,
    });

    // User info if provided
    if (options.nomeUtente || options.codiceFiscale) {
      y -= 25;
      if (options.nomeUtente) {
        page.drawText(`Utente: ${options.nomeUtente}`, {
          x: marginLeft, y, size: 10, font: fontRegular, color: COLORS.darkGray,
        });
        y -= 15;
      }
      if (options.codiceFiscale) {
        page.drawText(`C.F.: ${options.codiceFiscale}`, {
          x: marginLeft, y, size: 10, font: fontRegular, color: COLORS.darkGray,
        });
      }
    }

    // =====
    y -= 35;
    page.drawText('RIEPILOGO DETRAZIONI', {
      x: marginLeft,
      y,
      size: 14,
      font: fontBold,
      color: COLORS.blue,
    });

    y -= 25;

    // Table header
    const colWidths = [110, 75, 85, 55, 150];
    const tableWidth = colWidths.reduce((a, b) => a + b, 0);

    // Draw header background
    page.drawRectangle({
      x: marginLeft,
      y: y - 5,
      width: tableWidth,
      height: 22,
      color: COLORS.blue,
    });

    // Header text
    const headers = ['Categoria', 'Speso €', 'Recuperabile €', 'Aliquota', 'Note/Rigo 730'];
    let x = marginLeft;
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

    y -= 25;

    // Table rows
    let totaleSpeso = 0;
    let totaleRecuperabile = 0;

    detrazioni.forEach((d, index) => {
      const rowColor = d.flagVerifica ? COLORS.yellow : (index % 2 === 0 ? COLORS.gray : COLORS.white);

      // Draw row background
      page.drawRectangle({
        x: marginLeft,
        y: y - 5,
        width: tableWidth,
        height: 22,
        color: rowColor,
      });

      x = marginLeft;

      // Categoria
      page.drawText(d.detrazione.toUpperCase().substring(0, 15), {
        x: x + 5, y, size: 9, font: fontBold, color: COLORS.darkGray,
      });
      x += colWidths[0];

      // Speso
      page.drawText(d.importoSpeso.toFixed(2), {
        x: x + 5, y, size: 9, font: fontRegular, color: COLORS.darkGray,
      });
      x += colWidths[1];

      // Recuperabile
      page.drawText(d.recuperabile.toFixed(2), {
        x: x + 5, y, size: 9, font: fontBold, color: COLORS.green,
      });
      x += colWidths[2];

      // Aliquota
      const aliquotaText = d.aliquotaApplicata > 0
        ? `${(d.aliquotaApplicata * 100).toFixed(0)}%`
        : '-';
      page.drawText(aliquotaText, {
        x: x + 5, y, size: 9, font: fontRegular, color: COLORS.darkGray,
      });
      x += colWidths[3];

      // Note/Rigo
      const rigo = getRigo730(d.detrazione);
      const noteText = d.flagVerifica ? `! ${rigo}` : rigo;
      page.drawText(noteText.substring(0, 20), {
        x: x + 5, y, size: 8, font: fontRegular,
        color: d.flagVerifica ? COLORS.red : COLORS.darkGray,
      });

      totaleSpeso += d.importoSpeso;
      totaleRecuperabile += d.recuperabile;
      y -= 22;
    });

    // Total row
    page.drawRectangle({
      x: marginLeft,
      y: y - 5,
      width: tableWidth,
      height: 26,
      color: rgb(0.9, 0.95, 0.9),
      borderColor: COLORS.green,
      borderWidth: 2,
    });

    x = marginLeft;
    page.drawText('TOTALE', {
      x: x + 5, y, size: 11, font: fontBold, color: COLORS.darkGray,
    });
    x += colWidths[0];

    page.drawText(totaleSpeso.toFixed(2), {
      x: x + 5, y, size: 10, font: fontBold, color: COLORS.darkGray,
    });
    x += colWidths[1];

    page.drawText(totaleRecuperabile.toFixed(2), {
      x: x + 5, y, size: 12, font: fontBold, color: COLORS.green,
    });

    // ========== ISTRUZIONI 730 ==========
    y -= 45;
    page.drawText('ISTRUZIONI PER MODELLO 730/2026', {
      x: marginLeft, y, size: 12, font: fontBold, color: COLORS.blue,
    });

    const istruzioni = [
      '• Medicine/Spese sanitarie: E1-E5 - 19% oltre €129,11 franchigia',
      '• Ristrutturazioni: E41-E43 - 50% (prima casa) o 36% in 10 rate',
      '• Asilo Nido: E8 cod.33 - 19% max €632 | Mobili: E57 - 50% max €5.000',
      '• Affitto: E71 - €150-300 fisso | Badante: E23 - Deduzione max €1.549',
      '• Previdenza: E27-E30 - Deduzione max €5.164 | Funebre: E8 cod.14 - 19%',
      '',
      'IMPORTANTE: Conservare ORIGINALI per CAF. Deduzioni riducono reddito.',
    ];

    y -= 18;
    istruzioni.forEach(line => {
      page.drawText(line, {
        x: marginLeft, y, size: 9, font: fontRegular, color: COLORS.darkGray,
      });
      y -= 13;
    });

    // ========== AVVERTENZE (Devils Advocate) ==========
    const significantWarnings = (options.warnings || []).filter(
      w => w.severita === 'warning' || w.severita === 'error'
    );

    if (significantWarnings.length > 0) {
      y -= 25;
      page.drawText('AVVERTENZE', {
        x: marginLeft, y, size: 12, font: fontBold, color: COLORS.red,
      });

      y -= 18;

      // Draw warnings box
      const warningsBoxHeight = Math.min(significantWarnings.length * 35 + 10, 120);
      page.drawRectangle({
        x: marginLeft,
        y: y - warningsBoxHeight,
        width: tableWidth,
        height: warningsBoxHeight,
        color: rgb(1, 0.98, 0.95),
        borderColor: COLORS.red,
        borderWidth: 1,
      });

      const warningsStartY = y - 5;
      significantWarnings.slice(0, 3).forEach((warning, idx) => {
        const warningY = warningsStartY - (idx * 35);
        const icon = warning.severita === 'error' ? '!' : '!';
        const iconColor = warning.severita === 'error' ? COLORS.red : rgb(0.8, 0.6, 0);

        // Icon
        page.drawText(icon, {
          x: marginLeft + 10, y: warningY, size: 12, font: fontBold, color: iconColor,
        });

        // Title
        page.drawText(warning.titolo.substring(0, 40), {
          x: marginLeft + 25, y: warningY, size: 9, font: fontBold, color: COLORS.darkGray,
        });

        // Message (truncated)
        const truncatedMsg = warning.messaggio.length > 70
          ? warning.messaggio.substring(0, 67) + '...'
          : warning.messaggio;
        page.drawText(truncatedMsg, {
          x: marginLeft + 25, y: warningY - 12, size: 7, font: fontRegular, color: COLORS.darkGray,
        });
      });

      if (significantWarnings.length > 3) {
        page.drawText(`+ ${significantWarnings.length - 3} altre avvertenze - vedi app per dettagli`, {
          x: marginLeft + 10, y: y - warningsBoxHeight + 8, size: 7, font: fontRegular, color: COLORS.lightGray,
        });
      }

      y -= warningsBoxHeight + 5;
    }

    // ========== DISCLAIMER ==========
    y -= 20;
    const disclaimerBoxHeight = 70;
    page.drawRectangle({
      x: marginLeft,
      y: y - disclaimerBoxHeight,
      width: tableWidth,
      height: disclaimerBoxHeight,
      color: rgb(0.98, 0.98, 0.98),
      borderColor: COLORS.lightGray,
      borderWidth: 1,
    });

    y -= 12;
    page.drawText('DISCLAIMER', {
      x: marginLeft + 10, y, size: 9, font: fontBold, color: COLORS.darkGray,
    });

    const disclaimer = [
      'Documento informativo - NON sostituisce consulenza CAF o commercialista.',
      'Calcoli indicativi basati su normativa IRPEF aggiornata a gennaio 2026.',
      'Dati trattati secondo GDPR (Reg. UE 2016/679), cancellati dopo generazione.',
      'DEDOTTO.ai non assume responsabilita per errori o mancati benefici fiscali.',
    ];

    y -= 11;
    disclaimer.forEach(line => {
      page.drawText(line, {
        x: marginLeft + 10, y, size: 7, font: fontRegular, color: COLORS.lightGray,
      });
      y -= 10;
    });

    // ========== FOOTER ==========
    page.drawText(`Generato da DEDOTTO.ai | dedotto.ai | ${dataGenerazione}`, {
      x: marginLeft,
      y: 30,
      size: 8,
      font: fontRegular,
      color: COLORS.lightGray,
    });

    // Generate PDF bytes
    const pdfBytes = await doc.save();
    const base64 = Buffer.from(pdfBytes).toString('base64');

    console.log(`[PDF] Generated successfully. Size: ${Math.round(pdfBytes.length / 1024)}KB`);

    return {
      success: true,
      base64,
      filename: `pratica-dedotto-${Date.now()}.pdf`,
      totaleRecuperabile,
      numeroPagine: 1,
    };

  } catch (error) {
    console.error('[PDF] Generation error:', error);
    return {
      success: false,
      base64: '',
      filename: '',
      totaleRecuperabile: 0,
      numeroPagine: 0,
      error: `Errore generazione PDF: ${(error as Error).message}`,
    };
  }
}

// ============================================
// HELPER: Get Rigo 730
// ============================================

function getRigo730(categoria: string): string {
  const mapping: Record<string, string> = {
    medicine: 'E1-E5',
    medico: 'E1-E5',
    palestra: 'E8 cod.16',
    asilo: 'E8 cod.33',
    ristrutturazione: 'E41-E43',
    bonifico: 'E41-E43',
    bonifico_altro: 'E41-E43 (36%)',
    veterinario: 'E8 cod.29',
    trasporti: 'E8 cod.40',
    istruzione: 'E8 cod.12-13',
    donazioni: 'E8 cod.61-62',
    mutuo: 'E7',
    mobili: 'E57',
    funebre: 'E8 cod.14',
    assicurazione: 'E8 cod.36',
    affitto: 'E71',
    badante: 'E23 (deduz.)',
    previdenza: 'E27-E30 (deduz.)',
  };
  return mapping[categoria.toLowerCase()] || 'Verificare CAF';
}
