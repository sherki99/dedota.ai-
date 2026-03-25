// ============================================
// User Scans API - DEDOTTO.ai
// GET /api/user/scans
// ============================================

import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getScansByUserId, getUserBySupabaseId } from '@/lib/db'
import { success, ApiErrors } from '@/lib/api-response'
import { logger } from '@/lib/logger'

/**
 * GET /api/user/scans
 * Returns all scans for the authenticated user
 */
export async function GET() {
  try {
    // Get authenticated user
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return ApiErrors.unauthorized()
    }

    // Get database user
    const dbUser = await getUserBySupabaseId(user.id)

    if (!dbUser) {
      return ApiErrors.userNotFound()
    }

    // Get all scans for this user
    const scans = await getScansByUserId(dbUser.id)

    // Transform scans for response
    const scanList = scans.map((scan) => ({
      id: scan.id,
      createdAt: scan.createdAt.toISOString(),
      totaleRecuperabile: scan.totaleRecuperabile,
      detrazioniCount: Array.isArray(scan.detrazioni) ? scan.detrazioni.length : 0,
      paymentStatus: scan.paymentStatus,
      hasPdf: !!scan.pdfUrl,
    }))

    return success({ scans: scanList })
  } catch (error) {
    logger.error('Failed to load user scans', error as Error)
    return ApiErrors.internalError('Errore nel caricamento degli scan')
  }
}
