// ============================================
// Scan PDF Download API - DEDOTTO.ai
// GET /api/scan/[id]/pdf
// ============================================

import { type NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getScanById, getUserBySupabaseId } from '@/lib/db'
import { getPDFSignedUrl } from '@/lib/storage'
import { generatePDF } from '@/lib/pdf-service'
import type { Detrazione } from '@/types'

interface RouteParams {
  params: Promise<{
    id: string
  }>
}

/**
 * GET /api/scan/[id]/pdf
 * Returns a signed URL for the PDF or regenerates it
 * Requires authentication and payment
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: scanId } = await params

    // Get authenticated user
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Non autenticato' },
        { status: 401 }
      )
    }

    // Get database user
    const dbUser = await getUserBySupabaseId(user.id)

    if (!dbUser) {
      return NextResponse.json(
        { error: 'Utente non trovato' },
        { status: 404 }
      )
    }

    // Get the scan
    const scan = await getScanById(scanId)

    if (!scan) {
      return NextResponse.json(
        { error: 'Scan non trovato' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (scan.userId !== dbUser.id) {
      return NextResponse.json(
        { error: 'Non autorizzato' },
        { status: 403 }
      )
    }

    // Check payment status
    if (scan.paymentStatus !== 'completed') {
      return NextResponse.json(
        { error: 'Pagamento richiesto', paymentRequired: true },
        { status: 402 }
      )
    }

    // Try to get signed URL if PDF exists
    if (scan.pdfUrl) {
      try {
        const signedUrl = await getPDFSignedUrl(scan.pdfUrl)
        return NextResponse.json({
          success: true,
          url: signedUrl,
          expiresIn: 3600, // 1 hour
        })
      } catch (storageError) {
        console.error('[PDF Download] Storage error:', storageError)
        // Fall through to regenerate PDF
      }
    }

    // Regenerate PDF if not in storage
    console.log(`[PDF Download] Regenerating PDF for scan ${scanId}`)

    const detrazioni = scan.detrazioni as unknown as Detrazione[]
    const pdfResult = await generatePDF(detrazioni)

    if (!pdfResult.success || !pdfResult.base64) {
      return NextResponse.json(
        { error: 'Errore generazione PDF' },
        { status: 500 }
      )
    }

    // Return base64 directly (client can decode and download)
    return NextResponse.json({
      success: true,
      pdfBase64: pdfResult.base64,
    })
  } catch (error) {
    console.error('[PDF Download] Error:', error)
    return NextResponse.json(
      { error: 'Errore nel download del PDF' },
      { status: 500 }
    )
  }
}
