import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getOrCreateUser } from '@/lib/auth'
import { success, ApiErrors } from '@/lib/api-response'
import { logger } from '@/lib/logger'

/**
 * POST /api/auth/sync
 * Syncs Supabase user with Prisma database
 * Called automatically after sign in
 */
export async function POST() {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return ApiErrors.unauthorized()
    }

    // Sync user to database
    const dbUser = await getOrCreateUser(user)

    return success({
      user: {
        id: dbUser.id,
        email: dbUser.email,
      },
    })
  } catch (error) {
    logger.error('Auth sync error', error as Error)
    return ApiErrors.internalError('Failed to sync user')
  }
}
