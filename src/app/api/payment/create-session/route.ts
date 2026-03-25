// ============================================
// Stripe Checkout Session API - DEDOTTO.ai
// POST /api/payment/create-session
// ============================================

import { type NextRequest, NextResponse } from 'next/server';
import { stripe, STRIPE_CONFIG, isStripeConfigured } from '@/lib/stripe';
import { createPayment, getScanById } from '@/lib/db';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function POST(request: NextRequest) {
  console.log('[PAYMENT] Creating checkout session...');

  // Check if Stripe is configured
  if (!isStripeConfigured()) {
    console.error('[PAYMENT] Stripe not configured');
    return NextResponse.json(
      {
        success: false,
        error: 'Pagamenti non configurati. Contatta il supporto.',
      },
      { status: 503 }
    );
  }

  try {
    // Parse request body
    const body = await request.json();
    const { sessionId, totaleRecuperabile, scanId } = body;

    // Support both old (sessionId) and new (scanId) flows
    if (!sessionId && !scanId) {
      return NextResponse.json(
        { success: false, error: 'Session ID o Scan ID mancante' },
        { status: 400 }
      );
    }

    // Get base URL for redirects
    const origin = request.headers.get('origin') || 'http://localhost:3000';

    // Check if user is authenticated and scan exists
    let customerEmail: string | undefined;
    let scan = null;

    if (scanId) {
      scan = await getScanById(scanId);
      if (scan?.user?.email) {
        customerEmail = scan.user.email;
      }
    }

    // Also try to get email from Supabase session
    if (!customerEmail) {
      try {
        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.email) {
          customerEmail = user.email;
        }
      } catch {
        // Not authenticated, continue without email
      }
    }

    // Create Stripe Checkout Session
    // Use existing price ID if available, otherwise create price dynamically
    const lineItems = STRIPE_CONFIG.PRICE_ID
      ? [{ price: STRIPE_CONFIG.PRICE_ID, quantity: 1 }]
      : [
          {
            price_data: {
              currency: STRIPE_CONFIG.CURRENCY,
              product_data: {
                name: STRIPE_CONFIG.PRODUCT_NAME,
                description: `${STRIPE_CONFIG.PRODUCT_DESCRIPTION}. Risparmio stimato: €${totaleRecuperabile?.toFixed(2) || '0.00'}`,
              },
              unit_amount: STRIPE_CONFIG.PRICE_AMOUNT,
            },
            quantity: 1,
          },
        ];

    const stripeSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: lineItems,
      // Store IDs in metadata for webhook
      metadata: {
        scan_id: scanId || '',
        dedotto_session_id: sessionId || '', // Legacy support
        totale_recuperabile: String(totaleRecuperabile || 0),
      },
      // Success and cancel URLs
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cancel?session_id=${sessionId || scanId}`,
      // Locale
      locale: 'it',
      // Customer email (pre-fill if known)
      customer_email: customerEmail,
      billing_address_collection: 'auto',
    });

    console.log(`[PAYMENT] Stripe session created: ${stripeSession.id}`);

    // Create Payment record if we have a scanId
    if (scanId) {
      try {
        await createPayment({
          scanId,
          stripeSessionId: stripeSession.id,
          amount: STRIPE_CONFIG.PRICE_AMOUNT / 100, // Convert cents to euros
        });
        console.log(`[PAYMENT] Payment record created for scan ${scanId}`);
      } catch (dbError) {
        console.error('[PAYMENT] Failed to create payment record:', dbError);
        // Continue anyway - webhook will handle this
      }
    }

    return NextResponse.json({
      success: true,
      sessionId: stripeSession.id,
      url: stripeSession.url,
    });

  } catch (error) {
    console.error('[PAYMENT] Error creating session:', error);

    const errorMessage = error instanceof Error ? error.message : 'Errore sconosciuto';

    return NextResponse.json(
      {
        success: false,
        error: `Errore creazione pagamento: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}

// Health check
export async function GET() {
  return NextResponse.json({
    status: isStripeConfigured() ? 'ready' : 'not_configured',
    service: 'DEDOTTO.ai Stripe Checkout',
    price: `€${(STRIPE_CONFIG.PRICE_AMOUNT / 100).toFixed(2)}`,
    timestamp: new Date().toISOString(),
  });
}
