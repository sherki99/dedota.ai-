import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getOrCreateUser } from '@/lib/auth'

/**
 * GET /auth/callback
 * Handles magic link and OAuth callback redirects
 * Exchanges auth code for session and syncs user to database
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const error = requestUrl.searchParams.get('error')
  const errorDescription = requestUrl.searchParams.get('error_description')

  // Handle OAuth errors
  if (error) {
    console.error('[Auth Callback] Error:', error, errorDescription)
    return NextResponse.redirect(
      new URL(`/auth?error=${encodeURIComponent(errorDescription || error)}`, requestUrl.origin)
    )
  }

  if (code) {
    try {
      const supabase = await createServerSupabaseClient()

      // Exchange code for session
      const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

      if (exchangeError) {
        console.error('[Auth Callback] Exchange error:', exchangeError)
        return NextResponse.redirect(
          new URL(`/auth?error=${encodeURIComponent(exchangeError.message)}`, requestUrl.origin)
        )
      }

      // Sync user to database
      if (data.user) {
        try {
          await getOrCreateUser(data.user)
        } catch (syncError) {
          console.error('[Auth Callback] User sync error:', syncError)
          // Continue anyway - user is authenticated, sync can retry later
        }
      }

      // Redirect to dashboard on success
      return NextResponse.redirect(new URL('/dashboard', requestUrl.origin))
    } catch (err) {
      console.error('[Auth Callback] Unexpected error:', err)
      return NextResponse.redirect(
        new URL('/auth?error=Errore+durante+l%27autenticazione', requestUrl.origin)
      )
    }
  }

  // No code provided, redirect to auth page
  return NextResponse.redirect(new URL('/auth', requestUrl.origin))
}
