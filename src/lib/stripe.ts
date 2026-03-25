// ============================================
// Stripe Configuration - DEDOTTO.ai
// ============================================

import Stripe from 'stripe';

// Validate environment variables
if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('[STRIPE] Warning: STRIPE_SECRET_KEY not set - payments will fail');
}

// Initialize Stripe with secret key
// Note: Using type assertion because @types/stripe may not have latest API versions
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia' as Stripe.LatestApiVersion,
  typescript: true,
});

// Product configuration
export const STRIPE_CONFIG = {
  // Use existing price ID from Stripe Dashboard (€19.00)
  PRICE_ID: process.env.STRIPE_PRICE_ID || '',
  // Fallback values if creating price dynamically
  PRICE_AMOUNT: 1900,
  CURRENCY: 'eur',
  PRODUCT_NAME: 'DEDOTTO.ai - Pratica Pronta PDF',
  PRODUCT_DESCRIPTION: 'Report detrazioni IRPEF completo con istruzioni per 730',
};

// Check if Stripe is properly configured
export function isStripeConfigured(): boolean {
  return !!(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_SECRET_KEY.startsWith('sk_')
  );
}
