// ============================================
// Auth Client Utilities - DEDOTTO.ai
// Client-side auth functions for use in Client Components
// ============================================

import { createClient } from '@/lib/supabase'

/**
 * Sign in with magic link (email)
 * Sends a magic link to the user's email
 */
export async function signInWithEmail(email: string, redirectTo?: string) {
  const supabase = createClient()

  const { data, error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo || `${window.location.origin}/auth/callback`,
    },
  })

  return { data, error }
}

/**
 * Sign in with OAuth provider (Google or Apple)
 */
export async function signInWithOAuth(provider: 'google' | 'apple') {
  const supabase = createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })

  return { data, error }
}

/**
 * Sign out the current user
 */
export async function signOut() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  return { error }
}

/**
 * Get session on client side
 */
export async function getClientSession() {
  const supabase = createClient()
  const { data: { session }, error } = await supabase.auth.getSession()
  return { session, error }
}
