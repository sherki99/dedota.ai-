// ============================================
// Supabase Client - DEDOTTO.ai
// Browser client for use in Client Components
// ============================================

import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/**
 * Create a Supabase client for use in the browser (Client Components)
 * Uses anon key with RLS policies
 */
export function createClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    // During build or when env vars are not set, log warning but don't crash
    // This allows the app to build; runtime will fail if actually used
    if (typeof window === 'undefined') {
      console.warn(
        'Missing Supabase environment variables during build. ' +
        'This is expected if NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are not set.'
      )
    }
    // Return a dummy URL to allow build to succeed
    // Actual auth operations will fail at runtime if env vars are not configured
    return createBrowserClient(
      supabaseUrl || 'https://placeholder.supabase.co',
      supabaseAnonKey || 'placeholder-anon-key'
    )
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

// Re-export types for convenience
export type { User, Session, AuthError } from '@supabase/supabase-js'
