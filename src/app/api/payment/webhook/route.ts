// ============================================
// Stripe Webhook Handler - DEDOTTO.ai
// POST /api/payment/webhook
// ============================================

import { type NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { completePayment, updatePaymentByStripeSession, getScanById, getPaymentByStripeSessionId } from '@/lib/db';
import { sendWelcomeEmail, sendPaymentConfirmation } from '@/lib/email';
import { generatePDF } from '@/lib/pdf-service';
import { analyzeRisks } from '@/lib/devils-advocate';
import Stripe from 'stripe';
import type { Detrazione } from '@/types';

// Disable body parsing - we need raw body for Stripe signature verification
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  console.log('[WEBHOOK] Received Stripe webhook');

  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    console.error('[WEBHOOK] Missing stripe-signature header');
    return NextResponse.json(
      { error: 'Missing signature' },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('[WEBHOOK] STRIPE_WEBHOOK_SECRET not configured');
    return NextResponse.json(
      { error: 'Webhook not configured' },
      { status: 503 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[WEBHOOK] Signature verification failed: ${errorMessage}`);
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${errorMessage}` },
      { status: 400 }
    );
  }

  console.log(`[WEBHOOK] Event type: ${event.type}`);

  // Handle specific events
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutComplete(session);
      break;
    }

    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session;
      console.log(`[WEBHOOK] Session expired: ${session.id}`);
      break;
    }

    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log(`[WEBHOOK] Payment succeeded: ${paymentIntent.id}`);
      break;
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log(`[WEBHOOK] Payment failed: ${paymentIntent.id}`);
      console.log(`[WEBHOOK] Failure reason: ${paymentIntent.last_payment_error?.message}`);
      break;
    }

    default:
      console.log(`[WEBHOOK] Unhandled event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}

// Handle successful checkout
async function handleCheckoutComplete(session: Stripe.Checkout.Session) {
  console.log(`[WEBHOOK] Checkout completed: ${session.id}`);
  console.log(`[WEBHOOK] Payment status: ${session.payment_status}`);
  console.log(`[WEBHOOK] Metadata:`, session.metadata);

  const scanId = session.metadata?.scan_id;
  const totaleRecuperabile = session.metadata?.totale_recuperabile;
  const customerEmail = session.customer_details?.email;

  // Legacy support for old sessions without scan_id
  const dedottoSessionId = session.metadata?.dedotto_session_id;

  if (scanId) {
    // New flow: Update database records
    try {
      const payment = await completePayment(session.id);
      console.log(`[WEBHOOK] Payment ${payment.id} completed for scan ${payment.scanId}`);

      // Send emails after successful payment
      if (customerEmail) {
        await sendPostPaymentEmails(session.id, scanId, customerEmail);
      }
    } catch (error) {
      console.error(`[WEBHOOK] Failed to complete payment:`, error);
      // Don't throw - webhook should still acknowledge receipt
    }
  } else if (dedottoSessionId) {
    // Legacy flow: just log
    console.log(`[WEBHOOK] Legacy session ${dedottoSessionId} marked as paid`);
  } else {
    console.warn('[WEBHOOK] No scan_id or dedotto_session_id in metadata');
    return;
  }

  console.log(`[WEBHOOK] Totale recuperabile: €${totaleRecuperabile}`);
}

// Send emails after successful payment
async function sendPostPaymentEmails(
  stripeSessionId: string,
  scanId: string,
  email: string
) {
  try {
    // Get scan data
    const scan = await getScanById(scanId);
    if (!scan) {
      console.error(`[WEBHOOK] Scan ${scanId} not found for email`);
      return;
    }

    const detrazioni = scan.detrazioni as unknown as Detrazione[];

    // Get payment data
    const payment = await getPaymentByStripeSessionId(stripeSessionId);
    if (!payment) {
      console.error(`[WEBHOOK] Payment not found for session ${stripeSessionId}`);
      return;
    }

    // Generate fresh PDF with warnings
    const warnings = analyzeRisks(detrazioni);
    const pdfResult = await generatePDF(detrazioni, { warnings });

    if (!pdfResult.success) {
      console.error(`[WEBHOOK] Failed to generate PDF for email`);
      return;
    }

    // Send welcome email with PDF
    const scanData = {
      id: scan.id,
      detrazioni,
      totaleRecuperabile: scan.totaleRecuperabile,
      createdAt: scan.createdAt,
    };

    await sendWelcomeEmail(email, scanData, pdfResult.base64);

    // Send payment confirmation
    const paymentData = {
      id: payment.id,
      amount: payment.amount,
      stripeSessionId: payment.stripeSessionId,
      completedAt: payment.completedAt || new Date(),
    };

    await sendPaymentConfirmation(email, paymentData, scanId);

    console.log(`[WEBHOOK] Emails sent successfully to ${email}`);
  } catch (error) {
    console.error(`[WEBHOOK] Failed to send post-payment emails:`, error);
    // Don't throw - payment is complete, email failure shouldn't affect that
  }
}

// Handle failed payment
async function handlePaymentFailed(session: Stripe.Checkout.Session) {
  console.log(`[WEBHOOK] Payment failed for session: ${session.id}`);

  try {
    await updatePaymentByStripeSession(session.id, 'failed');
  } catch (error) {
    console.error(`[WEBHOOK] Failed to update payment status:`, error);
  }
}

// NOTE: GET handler removed for security - payment verification moved to /api/payment/verify
