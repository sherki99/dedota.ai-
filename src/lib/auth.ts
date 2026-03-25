// ============================================
// Auth Server Utilities - DEDOTTO.ai
// Server-side auth functions for use in Server Components and API Routes
// ============================================

import { createServerSupabaseClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import type { User, Session } from '@supabase/supabase-js'

// ============================================
// AUTH FUNCTIONS - SERVER SIDE
// ============================================

/**
 * Get the current user session on the server
 * Use this in Server Components and API Routes
 */
export async function getSession(): Promise<Session | null> {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    return session
  } catch {
    return null
  }
}

/**
 * Check if user is authenticated on the server
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession()
  return !!session?.user
}

/**
 * Get current Supabase user or null
 */
export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession()
  return session?.user ?? null
}

/**
 * Get or create user in Prisma database
 * Syncs Supabase Auth user with our database
 * Returns the database user record
 */
export async function getOrCreateUser(supabaseUser: User) {
  if (!supabaseUser.email) {
    throw new Error('User email is required')
  }

  // Try to find existing user by Supabase ID
  let dbUser = await prisma.user.findUnique({
    where: { supabaseId: supabaseUser.id },
  })

  if (dbUser) {
    return dbUser
  }

  // Try to find by email (might exist from previous auth method)
  dbUser = await prisma.user.findUnique({
    where: { email: supabaseUser.email },
  })

  if (dbUser) {
    // Update with Supabase ID
    dbUser = await prisma.user.update({
      where: { id: dbUser.id },
      data: { supabaseId: supabaseUser.id },
    })
    return dbUser
  }

  // Create new user
  dbUser = await prisma.user.create({
    data: {
      email: supabaseUser.email,
      supabaseId: supabaseUser.id,
    },
  })

  return dbUser
}

/**
 * Get database user by Supabase session
 * Returns null if not authenticated or user not in database
 */
export async function getDbUser() {
  const supabaseUser = await getCurrentUser()

  if (!supabaseUser) {
    return null
  }

  return await prisma.user.findUnique({
    where: { supabaseId: supabaseUser.id },
  })
}

// ============================================
// USER PROFILE (for IRPEF calculations)
// ============================================

export interface UserProfile {
  email?: string
  annoFiscale: number
  redditoLordo: '<30k' | '30-50k' | '50-80k' | '>80k'
  createdAt: string
}

/**
 * Get IRPEF aliquota based on income bracket
 * Used for more accurate deduction calculations
 */
export function getAliquotaIRPEF(redditoLordo: UserProfile['redditoLordo']): number {
  // IRPEF 2026 brackets (simplified)
  switch (redditoLordo) {
    case '<30k':
      return 0.23 // 23%
    case '30-50k':
      return 0.35 // 35%
    case '50-80k':
      return 0.43 // 43%
    case '>80k':
      return 0.43 // 43%
    default:
      return 0.23
  }
}
