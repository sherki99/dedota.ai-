// ============================================
// Environment Validation - DEDOTTO.ai
// Validates required env vars on startup
// ============================================

import { z } from 'zod'

// Schema for server-side environment variables
const serverEnvSchema = z.object({
  // Supabase (Required)
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('NEXT_PUBLIC_SUPABASE_URL must be a valid URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'NEXT_PUBLIC_SUPABASE_ANON_KEY is required'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required').optional(),

  // Database
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required').optional(),

  // Stripe (Optional but validated if present)
  STRIPE_SECRET_KEY: z.string().startsWith('sk_', 'STRIPE_SECRET_KEY must start with sk_').optional(),
  STRIPE_PRICE_ID: z.string().startsWith('price_', 'STRIPE_PRICE_ID must start with price_').optional(),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_', 'STRIPE_WEBHOOK_SECRET must start with whsec_').optional(),

  // Azure OpenAI (Optional)
  LLM_ENABLED: z.enum(['true', 'false']).optional().default('false'),
  AZURE_OPENAI_API_KEY: z.string().optional(),
  AZURE_API_BASE: z.string().url().optional(),

  // SendGrid (Optional)
  SENDGRID_API_KEY: z.string().startsWith('SG.', 'SENDGRID_API_KEY must start with SG.').optional(),

  // Cron (Optional but recommended for production)
  CRON_SECRET: z.string().min(16, 'CRON_SECRET should be at least 16 characters').optional(),

  // Node environment
  NODE_ENV: z.enum(['development', 'production', 'test']).optional().default('development'),
})

// Schema for client-side environment variables (NEXT_PUBLIC_ only)
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_API_URL: z.string().url().optional(),
})

// Type exports
export type ServerEnv = z.infer<typeof serverEnvSchema>
export type ClientEnv = z.infer<typeof clientEnvSchema>

// Validation function for server-side
export function validateServerEnv(): ServerEnv {
  const result = serverEnvSchema.safeParse(process.env)

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `  ${field}: ${messages?.join(', ')}`)
      .join('\n')

    console.error('Environment validation failed:\n' + errorMessages)

    // In development, warn but don't crash
    if (process.env.NODE_ENV === 'development') {
      console.warn('[ENV] Running in development mode with missing env vars')
      return process.env as unknown as ServerEnv
    }

    throw new Error('Invalid environment configuration:\n' + errorMessages)
  }

  return result.data
}

// Validation function for client-side
export function validateClientEnv(): ClientEnv {
  const clientEnv = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  }

  const result = clientEnvSchema.safeParse(clientEnv)

  if (!result.success) {
    console.error('[ENV] Client environment validation failed')
    return clientEnv as ClientEnv
  }

  return result.data
}

// Check specific features
export function isStripeEnabled(): boolean {
  return !!(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_PRICE_ID
  )
}

export function isLLMEnabled(): boolean {
  return (
    process.env.LLM_ENABLED === 'true' &&
    !!process.env.AZURE_OPENAI_API_KEY &&
    !!process.env.AZURE_API_BASE
  )
}

export function isSendGridEnabled(): boolean {
  return !!process.env.SENDGRID_API_KEY
}

export function isCronSecured(): boolean {
  return !!process.env.CRON_SECRET
}

// Singleton for validated env
let _serverEnv: ServerEnv | null = null

export function getServerEnv(): ServerEnv {
  if (!_serverEnv) {
    _serverEnv = validateServerEnv()
  }
  return _serverEnv
}

// Log env status on import (server-side only)
if (typeof window === 'undefined') {
  console.log('[ENV] Environment check:')
  console.log(`  - Supabase: ${process.env.NEXT_PUBLIC_SUPABASE_URL ? 'configured' : 'MISSING'}`)
  console.log(`  - Stripe: ${isStripeEnabled() ? 'enabled' : 'disabled'}`)
  console.log(`  - LLM Fallback: ${isLLMEnabled() ? 'enabled' : 'disabled'}`)
  console.log(`  - SendGrid: ${isSendGridEnabled() ? 'enabled' : 'disabled'}`)
  console.log(`  - Cron Auth: ${isCronSecured() ? 'secured' : 'WARNING: unsecured'}`)
}
