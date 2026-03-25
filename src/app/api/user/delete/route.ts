// ============================================
// User Delete API - DEDOTTO.ai
// DELETE /api/user/delete
// GDPR: Account deletion
// ============================================

import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getUserBySupabaseId } from '@/lib/db'
import prisma from '@/lib/prisma'
import { success, ApiErrors } from '@/lib/api-response'
import { logger } from '@/lib/logger'

export const dynamic = 'force-dynamic'

/**
 * DELETE /api/user/delete
 * Delete user account and all associated data
 */
export async function DELETE() {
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

    // Delete all user data in a transaction
    await prisma.$transaction(async (tx) => {
      // Delete all payments for user's scans
      await tx.payment.deleteMany({
        where: {
          scan: {
            userId: dbUser.id,
          },
        },
      })

      // Delete all scans
      await tx.scan.deleteMany({
        where: { userId: dbUser.id },
      })

      // Delete user record
      await tx.user.delete({
        where: { id: dbUser.id },
      })
    })

    logger.info('User data deleted', { email: dbUser.email })

    return success({ message: 'Account eliminato con successo' })
  } catch (error) {
    logger.error('Delete account error', error as Error)
    return ApiErrors.internalError('Errore durante la cancellazione')
  }
}
