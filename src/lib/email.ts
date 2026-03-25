// ============================================
// Email Service - DEDOTTO.ai
// SendGrid Transactional Emails
// ============================================

import sgMail from '@sendgrid/mail';
import type { Detrazione } from '@/types';

// ============================================
// CONFIGURATION
// ============================================

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || '';
const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@dedotto.ai';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://dedotto.ai';

// Initialize SendGrid
if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

// ============================================
// TYPES
// ============================================

export interface ScanData {
  id: string;
  detrazioni: Detrazione[];
  totaleRecuperabile: number;
  createdAt: Date;
}

export interface PaymentData {
  id: string;
  amount: number;
  stripeSessionId: string;
  completedAt: Date;
}

// ============================================
// EMAIL CHECK
// ============================================

export function isEmailEnabled(): boolean {
  return Boolean(SENDGRID_API_KEY);
}

// ============================================
// TEMPLATES
// ============================================

function getUnsubscribeLink(email: string): string {
  const token = Buffer.from(email).toString('base64');
  return `${APP_URL}/unsubscribe?token=${token}`;
}

function getFooter(email: string): string {
  return `
    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center;">
      <p style="color: #9CA3AF; font-size: 12px; margin: 0;">
        Hai ricevuto questa email perché hai utilizzato DEDOTTO.ai
      </p>
      <p style="color: #9CA3AF; font-size: 12px; margin: 8px 0 0 0;">
        <a href="${getUnsubscribeLink(email)}" style="color: #6B7280; text-decoration: underline;">
          Gestisci preferenze email
        </a>
        &nbsp;|&nbsp;
        <a href="${APP_URL}/legal" style="color: #6B7280; text-decoration: underline;">
          Privacy Policy
        </a>
      </p>
      <p style="color: #9CA3AF; font-size: 11px; margin: 16px 0 0 0;">
        DEDOTTO.ai - Via Example 123, 20100 Milano (MI) - P.IVA 12345678901
      </p>
    </div>
  `;
}

function getBaseTemplate(content: string, email: string): string {
  return `
    <!DOCTYPE html>
    <html lang="it">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F9FAFB; margin: 0; padding: 0;">
      <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #111827; font-size: 28px; font-weight: bold; margin: 0;">
            DEDOTTO<span style="color: #10B981;">.ai</span>
          </h1>
        </div>

        <!-- Main Content -->
        <div style="background-color: #FFFFFF; border-radius: 16px; padding: 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          ${content}
        </div>

        ${getFooter(email)}
      </div>
    </body>
    </html>
  `;
}

// ============================================
// EMAIL FUNCTIONS
// ============================================

/**
 * Send welcome email with PDF attachment after payment
 */
export async function sendWelcomeEmail(
  email: string,
  scanData: ScanData,
  pdfBase64: string
): Promise<boolean> {
  if (!isEmailEnabled()) {
    console.log('[EMAIL] SendGrid not configured, skipping welcome email');
    return false;
  }

  const numeroDetrazioni = scanData.detrazioni.length;
  const totale = scanData.totaleRecuperabile.toFixed(2);

  const content = `
    <h2 style="color: #111827; font-size: 24px; margin: 0 0 16px 0;">
      La tua Pratica Pronta e qui!
    </h2>

    <p style="color: #6B7280; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
      Complimenti! Abbiamo analizzato i tuoi documenti e preparato il riepilogo
      delle detrazioni fiscali per il modello 730/2026.
    </p>

    <!-- Riepilogo Box -->
    <div style="background-color: #ECFDF5; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 16px;">
        <div>
          <p style="color: #6B7280; font-size: 14px; margin: 0;">Detrazioni trovate</p>
          <p style="color: #111827; font-size: 24px; font-weight: bold; margin: 4px 0 0 0;">${numeroDetrazioni}</p>
        </div>
        <div style="text-align: right;">
          <p style="color: #6B7280; font-size: 14px; margin: 0;">Totale recuperabile</p>
          <p style="color: #10B981; font-size: 24px; font-weight: bold; margin: 4px 0 0 0;">&euro;${totale}</p>
        </div>
      </div>
    </div>

    <p style="color: #6B7280; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0;">
      Trovi allegato il PDF "Pratica Pronta" con tutte le informazioni necessarie
      per compilare il tuo modello 730. Ricorda di conservare gli originali!
    </p>

    <!-- CTA Button -->
    <div style="text-align: center; margin: 32px 0;">
      <a href="${APP_URL}/dashboard"
         style="display: inline-block; background-color: #10B981; color: white; font-weight: bold;
                padding: 16px 32px; border-radius: 12px; text-decoration: none; font-size: 16px;">
        Accedi al tuo account
      </a>
    </div>

    <!-- Disclaimer -->
    <div style="background-color: #F9FAFB; border-radius: 8px; padding: 16px; margin-top: 24px;">
      <p style="color: #9CA3AF; font-size: 12px; line-height: 1.5; margin: 0;">
        <strong>Disclaimer:</strong> Questo documento ha valore puramente informativo e non sostituisce
        la consulenza di un CAF o commercialista. DEDOTTO.ai non assume responsabilita per errori
        o mancati benefici fiscali. I calcoli sono basati sulla normativa IRPEF aggiornata a gennaio 2026.
      </p>
    </div>
  `;

  try {
    await sgMail.send({
      to: email,
      from: {
        email: EMAIL_FROM,
        name: 'DEDOTTO.ai',
      },
      subject: 'La tua Pratica Pronta e qui!',
      html: getBaseTemplate(content, email),
      attachments: [
        {
          content: pdfBase64,
          filename: `DEDOTTO_PraticaPronta_${scanData.id}.pdf`,
          type: 'application/pdf',
          disposition: 'attachment',
        },
      ],
    });

    console.log(`[EMAIL] Welcome email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send welcome email:', error);
    return false;
  }
}

/**
 * Send payment confirmation email
 */
export async function sendPaymentConfirmation(
  email: string,
  paymentData: PaymentData,
  scanId: string
): Promise<boolean> {
  if (!isEmailEnabled()) {
    console.log('[EMAIL] SendGrid not configured, skipping payment confirmation');
    return false;
  }

  const dataOrdine = new Date(paymentData.completedAt).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const content = `
    <h2 style="color: #111827; font-size: 24px; margin: 0 0 16px 0;">
      Pagamento confermato
    </h2>

    <p style="color: #6B7280; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
      Grazie per il tuo acquisto! Il pagamento e stato elaborato con successo.
    </p>

    <!-- Ricevuta Box -->
    <div style="background-color: #F9FAFB; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
      <h3 style="color: #111827; font-size: 16px; margin: 0 0 16px 0;">Dettagli ordine</h3>

      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="color: #6B7280; padding: 8px 0;">Servizio</td>
          <td style="color: #111827; text-align: right; padding: 8px 0;">Pratica Pronta DEDOTTO.ai</td>
        </tr>
        <tr>
          <td style="color: #6B7280; padding: 8px 0;">Data</td>
          <td style="color: #111827; text-align: right; padding: 8px 0;">${dataOrdine}</td>
        </tr>
        <tr>
          <td style="color: #6B7280; padding: 8px 0;">ID Ordine</td>
          <td style="color: #111827; text-align: right; padding: 8px 0; font-family: monospace;">${paymentData.id.slice(0, 8)}...</td>
        </tr>
        <tr style="border-top: 1px solid #E5E7EB;">
          <td style="color: #111827; font-weight: bold; padding: 16px 0 8px 0;">Totale pagato</td>
          <td style="color: #10B981; font-weight: bold; font-size: 18px; text-align: right; padding: 16px 0 8px 0;">
            &euro;${(paymentData.amount / 100).toFixed(2)}
          </td>
        </tr>
      </table>
    </div>

    <p style="color: #6B7280; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0;">
      Il PDF con la tua Pratica Pronta e disponibile nel tuo account.
      Puoi scaricarlo in qualsiasi momento.
    </p>

    <!-- CTA Button -->
    <div style="text-align: center; margin: 32px 0;">
      <a href="${APP_URL}/dashboard"
         style="display: inline-block; background-color: #10B981; color: white; font-weight: bold;
                padding: 16px 32px; border-radius: 12px; text-decoration: none; font-size: 16px;">
        Scarica il tuo PDF
      </a>
    </div>

    <p style="color: #9CA3AF; font-size: 12px; text-align: center; margin: 0;">
      La ricevuta Stripe e disponibile nel portale di pagamento.
    </p>
  `;

  try {
    await sgMail.send({
      to: email,
      from: {
        email: EMAIL_FROM,
        name: 'DEDOTTO.ai',
      },
      subject: 'Pagamento confermato - DEDOTTO.ai',
      html: getBaseTemplate(content, email),
    });

    console.log(`[EMAIL] Payment confirmation sent to ${email}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send payment confirmation:', error);
    return false;
  }
}

/**
 * Send 730 reminder email (scheduled for April-June)
 */
export async function sendReminder730(
  email: string,
  detrazioni: Detrazione[],
  userName?: string
): Promise<boolean> {
  if (!isEmailEnabled()) {
    console.log('[EMAIL] SendGrid not configured, skipping 730 reminder');
    return false;
  }

  const totale = detrazioni.reduce((sum, d) => sum + d.recuperabile, 0).toFixed(2);
  const greeting = userName ? `Ciao ${userName}` : 'Ciao';

  const detrazioniList = detrazioni
    .slice(0, 5)
    .map(d => `<li style="margin-bottom: 8px;">${d.detrazione}: <strong>&euro;${d.recuperabile.toFixed(2)}</strong></li>`)
    .join('');

  const content = `
    <h2 style="color: #111827; font-size: 24px; margin: 0 0 16px 0;">
      Ricorda: hai detrazioni da inserire nel 730!
    </h2>

    <p style="color: #6B7280; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
      ${greeting}, ti ricordiamo che hai delle detrazioni salvate su DEDOTTO.ai
      pronte per essere inserite nel modello 730/2026.
    </p>

    <!-- Riepilogo Detrazioni -->
    <div style="background-color: #FEF3C7; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
      <h3 style="color: #92400E; font-size: 16px; margin: 0 0 16px 0;">
        Le tue detrazioni salvate
      </h3>
      <ul style="color: #92400E; margin: 0; padding-left: 20px;">
        ${detrazioniList}
        ${detrazioni.length > 5 ? `<li style="color: #B45309;">+ altre ${detrazioni.length - 5} detrazioni...</li>` : ''}
      </ul>
      <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #FCD34D;">
        <p style="color: #92400E; font-size: 14px; margin: 0;">Totale recuperabile stimato</p>
        <p style="color: #92400E; font-size: 28px; font-weight: bold; margin: 4px 0 0 0;">&euro;${totale}</p>
      </div>
    </div>

    <!-- Scadenza -->
    <div style="background-color: #FEE2E2; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
      <p style="color: #991B1B; font-size: 14px; margin: 0;">
        <strong>Scadenza 730:</strong> 30 settembre 2026
      </p>
      <p style="color: #991B1B; font-size: 12px; margin: 8px 0 0 0;">
        Ti consigliamo di presentare la dichiarazione in anticipo per evitare code e problemi.
      </p>
    </div>

    <!-- CTA Button -->
    <div style="text-align: center; margin: 32px 0;">
      <a href="${APP_URL}/dashboard"
         style="display: inline-block; background-color: #F97316; color: white; font-weight: bold;
                padding: 16px 32px; border-radius: 12px; text-decoration: none; font-size: 16px;">
        Rivedi le tue detrazioni
      </a>
    </div>

    <p style="color: #9CA3AF; font-size: 12px; text-align: center; margin: 0;">
      Hai bisogno di caricare nuovi scontrini? Accedi al tuo account!
    </p>
  `;

  try {
    await sgMail.send({
      to: email,
      from: {
        email: EMAIL_FROM,
        name: 'DEDOTTO.ai',
      },
      subject: 'Ricorda: hai detrazioni da inserire nel 730!',
      html: getBaseTemplate(content, email),
    });

    console.log(`[EMAIL] 730 reminder sent to ${email}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send 730 reminder:', error);
    return false;
  }
}

/**
 * Send annual renovation rate reminder
 */
export async function sendReminderRistrutturazione(
  email: string,
  detrazione: Detrazione,
  annoCorrente: number,
  userName?: string
): Promise<boolean> {
  if (!isEmailEnabled()) {
    console.log('[EMAIL] SendGrid not configured, skipping ristrutturazione reminder');
    return false;
  }

  const greeting = userName ? `Ciao ${userName}` : 'Ciao';

  const content = `
    <h2 style="color: #111827; font-size: 24px; margin: 0 0 16px 0;">
      Non dimenticare la rata ristrutturazione ${annoCorrente}
    </h2>

    <p style="color: #6B7280; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
      ${greeting}, ti ricordiamo che hai una detrazione per ristrutturazione attiva
      e quest'anno puoi recuperare un'altra rata!
    </p>

    <!-- Dettaglio Detrazione -->
    <div style="background-color: #EFF6FF; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
      <h3 style="color: #1E40AF; font-size: 16px; margin: 0 0 16px 0;">
        La tua detrazione ristrutturazione
      </h3>

      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="color: #6B7280; padding: 8px 0;">Tipo</td>
          <td style="color: #111827; text-align: right; padding: 8px 0;">${detrazione.detrazione}</td>
        </tr>
        <tr>
          <td style="color: #6B7280; padding: 8px 0;">Importo speso</td>
          <td style="color: #111827; text-align: right; padding: 8px 0;">&euro;${detrazione.importoSpeso.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="color: #6B7280; padding: 8px 0;">Aliquota</td>
          <td style="color: #111827; text-align: right; padding: 8px 0;">${(detrazione.aliquotaApplicata * 100).toFixed(0)}%</td>
        </tr>
        <tr style="border-top: 1px solid #BFDBFE;">
          <td style="color: #1E40AF; font-weight: bold; padding: 16px 0 8px 0;">Rata annuale</td>
          <td style="color: #1E40AF; font-weight: bold; font-size: 18px; text-align: right; padding: 16px 0 8px 0;">
            &euro;${(detrazione.recuperabile / 10).toFixed(2)}
          </td>
        </tr>
      </table>
    </div>

    <p style="color: #6B7280; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0;">
      Ricorda che le detrazioni per ristrutturazione sono ripartite in <strong>10 rate annuali</strong>.
      Assicurati di inserire la rata di quest'anno nel modello 730/${annoCorrente}.
    </p>

    <!-- CTA Button -->
    <div style="text-align: center; margin: 32px 0;">
      <a href="${APP_URL}/dashboard"
         style="display: inline-block; background-color: #2563EB; color: white; font-weight: bold;
                padding: 16px 32px; border-radius: 12px; text-decoration: none; font-size: 16px;">
        Carica nuovi documenti
      </a>
    </div>

    <p style="color: #9CA3AF; font-size: 12px; text-align: center; margin: 0;">
      Hai altre spese da detrarre? Scansionale con DEDOTTO.ai!
    </p>
  `;

  try {
    await sgMail.send({
      to: email,
      from: {
        email: EMAIL_FROM,
        name: 'DEDOTTO.ai',
      },
      subject: `Non dimenticare la rata ristrutturazione ${annoCorrente}`,
      html: getBaseTemplate(content, email),
    });

    console.log(`[EMAIL] Ristrutturazione reminder sent to ${email}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send ristrutturazione reminder:', error);
    return false;
  }
}

/**
 * Send test email (for development)
 */
export async function sendTestEmail(email: string): Promise<boolean> {
  if (!isEmailEnabled()) {
    console.log('[EMAIL] SendGrid not configured');
    return false;
  }

  const content = `
    <h2 style="color: #111827; font-size: 24px; margin: 0 0 16px 0;">
      Email di test
    </h2>
    <p style="color: #6B7280; font-size: 16px; line-height: 1.6;">
      Se stai leggendo questa email, la configurazione SendGrid funziona correttamente!
    </p>
    <p style="color: #6B7280; font-size: 14px; margin-top: 16px;">
      Timestamp: ${new Date().toISOString()}
    </p>
  `;

  try {
    await sgMail.send({
      to: email,
      from: {
        email: EMAIL_FROM,
        name: 'DEDOTTO.ai',
      },
      subject: 'Test Email - DEDOTTO.ai',
      html: getBaseTemplate(content, email),
    });

    console.log(`[EMAIL] Test email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send test email:', error);
    return false;
  }
}
