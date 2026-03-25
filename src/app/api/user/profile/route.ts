// ============================================
// User Profile API - DEDOTTO.ai
// GET/PATCH /api/user/profile
// ============================================

import { type NextRequest } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getUserBySupabaseId, updateUser, getUserScanStats } from '@/lib/db'
import { success, ApiErrors } from '@/lib/api-response'
import { logger } from '@/lib/logger'

export const dynamic = 'force-dynamic'

/**
 * GET /api/user/profile
 * Get current user's profile
 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return ApiErrors.unauthorized()
    }

    const dbUser = await getUserBySupabaseId(user.id)

    if (!dbUser) {
      return ApiErrors.userNotFound()
    }

    // Get scan stats
    const stats = await getUserScanStats(dbUser.id)

    return success({
      id: dbUser.id,
      email: dbUser.email,
      isPremium: false,
      premiumSince: null,
      reminderOptIn: dbUser.reminderOptIn,
      createdAt: dbUser.createdAt,
      scanCount: stats.totalScans,
      totalRecuperabile: stats.totalRecuperabile,
    })
  } catch (error) {
    logger.error('Profile GET error', error as Error)
    return ApiErrors.internalError()
  }
}

/**
 * PATCH /api/user/profile
 * Update user preferences
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return ApiErrors.unauthorized()
    }

    const dbUser = await getUserBySupabaseId(user.id)

    if (!dbUser) {
      return ApiErrors.userNotFound()
    }

    const body = await request.json()

    // Only allow updating specific fields
    const allowedUpdates: { gdprConsent?: boolean; reminderOptIn?: boolean } = {}

    if (typeof body.reminderOptIn === 'boolean') {
      allowedUpdates.reminderOptIn = body.reminderOptIn
    }

    if (typeof body.gdprConsent === 'boolean') {
      allowedUpdates.gdprConsent = body.gdprConsent
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return ApiErrors.validationError('Nessun campo valido da aggiornare')
    }

    const updated = await updateUser(dbUser.id, allowedUpdates)

    return success({
      user: {
        id: updated.id,
        reminderOptIn: updated.reminderOptIn,
        gdprConsent: updated.gdprConsent,
      },
    })
  } catch (error) {
    logger.error('Profile PATCH error', error as Error)
    return ApiErrors.internalError()
  }
}
