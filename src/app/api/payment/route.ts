// ============================================
// Payment API - DEDOTTO.ai
// MOCK endpoint - TODO: Implement Stripe
// ============================================

import { NextResponse } from 'next/server';

// ============================================
// TODO: STRIPE INTEGRATION
// ============================================
//
// Per implementare Stripe:
//
// 1. Installa dipendenze:
//    npm install stripe @stripe/stripe-js
//
// 2. Aggiungi variabili ambiente in .env.local:
//    STRIPE_SECRET_KEY=sk_test_xxx
//    STRIPE_PUBLISHABLE_KEY=pk_test_xxx
//    STRIPE_WEBHOOK_SECRET=whsec_xxx
//
// 3. Crea Payment Intent:
//    import Stripe from 'stripe';
//    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
//
//    const paymentIntent = await stripe.paymentIntents.create({
//      amount: 1999, // €19.99 in cents
//      currency: 'eur',
//      automatic_payment_methods: { enabled: true },
//    });
//
// 4. Frontend: usa @stripe/react-stripe-js per Elements
//
// 5. Webhook per conferma: /api/webhooks/stripe
//
// ============================================

interface PaymentRequest {
  amount: number;
  cardName?: string;
}

export async function POST(request: Request) {
  try {
    const body: PaymentRequest = await request.json();

    console.log('[PAYMENT] Mock payment request:', {
      amount: body.amount,
      cardName: body.cardName,
    });

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock: 90% success rate for testing
    const isSuccess = Math.random() > 0.1;

    if (isSuccess) {
      console.log('[PAYMENT] Mock payment successful');

      return NextResponse.json({
        success: true,
        paymentId: `mock_${Date.now()}`,
        message: 'Pagamento completato con successo',
        // In production: return clientSecret for Stripe confirmation
      });
    } else {
      console.log('[PAYMENT] Mock payment failed (simulated)');

      return NextResponse.json(
        {
          success: false,
          error: 'card_declined',
          message: 'La carta è stata rifiutata. Riprova con un altro metodo di pagamento.',
        },
        { status: 402 }
      );
    }
  } catch (error) {
    console.error('[PAYMENT] Error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'server_error',
        message: 'Errore del server. Riprova più tardi.',
      },
      { status: 500 }
    );
  }
}

// Health check
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'DEDOTTO.ai Payment API',
    mode: 'mock', // TODO: Change to 'live' when Stripe is implemented
    price: '€19.99',
    timestamp: new Date().toISOString(),
  });
}
