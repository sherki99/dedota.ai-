// ============================================
// Payment Verification API - DEDOTTO.ai
// GET /api/payment/verify?session_id=xxx
// Secure endpoint with rate limiting considerations
// ============================================

import { type NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { getPaymentByStripeSessionId } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get('session_id');

  if (!sessionId) {
    return NextResponse.json(
      { error: 'Missing session_id' },
      { status: 400 }
    );
  }

  // Validate session_id format (Stripe session IDs start with 'cs_')
  if (!sessionId.startsWith('cs_')) {
    return NextResponse.json(
      { error: 'Invalid session_id format' },
      { status: 400 }
    );
  }

  try {
    // First check our database
    const payment = await getPaymentByStripeSessionId(sessionId);

    if (payment) {
      // Return status from our database (more reliable after webhook processed)
      return NextResponse.json({
        paid: payment.status === 'completed',
        status: payment.status,
        scanId: payment.scanId,
      });
    }

    // Fallback to Stripe API if not in our database yet
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return NextResponse.json({
      paid: session.payment_status === 'paid',
      status: session.payment_status,
      // Don't expose customer email or metadata for security
    });
  } catch (error) {
    console.error('[VERIFY] Error verifying payment:', error);
    return NextResponse.json(
      { error: 'Unable to verify payment' },
      { status: 500 }
    );
  }
}
