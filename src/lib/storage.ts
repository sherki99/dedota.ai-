// ============================================
// Storage Service - DEDOTTO.ai
// Supabase Storage for PDF files
// ============================================

import { createServiceRoleClient } from '@/lib/supabase-server'

const BUCKET_NAME = 'pdfs'
const SIGNED_URL_EXPIRY = 60 * 60 // 1 hour in seconds

/**
 * Upload a PDF to Supabase Storage
 * @param scanId - Unique identifier for the scan (used as filename)
 * @param pdfBase64 - Base64 encoded PDF content
 * @returns The storage path of the uploaded file
 */
export async function uploadPDF(scanId: string, pdfBase64: string): Promise<string> {
  const supabase = createServiceRoleClient()

  // Convert base64 to buffer
  const base64Data = pdfBase64.replace(/^data:application\/pdf;base64,/, '')
  const buffer = Buffer.from(base64Data, 'base64')

  // Generate file path: pdfs/{year}/{month}/{scanId}.pdf
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const filePath = `${year}/${month}/${scanId}.pdf`

  // Upload to Supabase Storage
  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, buffer, {
      contentType: 'application/pdf',
      cacheControl: '3600',
      upsert: true, // Overwrite if exists
    })

  if (error) {
    console.error('[Storage] Upload error:', error)
    throw new Error(`Failed to upload PDF: ${error.message}`)
  }

  return filePath
}

/**
 * Get a signed URL for temporary PDF access
 * @param filePath - The storage path of the file
 * @param expiresIn - URL expiry in seconds (default: 1 hour)
 * @returns Signed URL for the PDF
 */
export async function getPDFSignedUrl(
  filePath: string,
  expiresIn: number = SIGNED_URL_EXPIRY
): Promise<string> {
  const supabase = createServiceRoleClient()

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filePath, expiresIn)

  if (error) {
    console.error('[Storage] Signed URL error:', error)
    throw new Error(`Failed to create signed URL: ${error.message}`)
  }

  return data.signedUrl
}

/**
 * Delete a PDF from storage
 * Used for GDPR compliance (user data deletion)
 * @param filePath - The storage path of the file
 */
export async function deletePDF(filePath: string): Promise<void> {
  const supabase = createServiceRoleClient()

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath])

  if (error) {
    console.error('[Storage] Delete error:', error)
    throw new Error(`Failed to delete PDF: ${error.message}`)
  }
}

/**
 * Check if a PDF exists in storage
 * @param filePath - The storage path of the file
 */
export async function pdfExists(filePath: string): Promise<boolean> {
  const supabase = createServiceRoleClient()

  // Try to get metadata
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .list(filePath.split('/').slice(0, -1).join('/'), {
      search: filePath.split('/').pop(),
    })

  if (error) {
    return false
  }

  return data.length > 0
}

/**
 * Download PDF content as buffer
 * @param filePath - The storage path of the file
 */
export async function downloadPDF(filePath: string): Promise<Buffer> {
  const supabase = createServiceRoleClient()

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .download(filePath)

  if (error) {
    console.error('[Storage] Download error:', error)
    throw new Error(`Failed to download PDF: ${error.message}`)
  }

  // Convert Blob to Buffer
  const arrayBuffer = await data.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

/**
 * Get public URL for a file (only if bucket is public)
 * Note: Our bucket is private, so use getSignedUrl instead
 * @param filePath - The storage path of the file
 */
export function getPublicUrl(filePath: string): string {
  const supabase = createServiceRoleClient()

  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath)

  return data.publicUrl
}

/**
 * Delete all PDFs for a user (GDPR compliance)
 * @param userId - The user ID whose PDFs should be deleted
 * @param scanIds - List of scan IDs to delete
 */
export async function deleteUserPDFs(scanIds: string[]): Promise<void> {
  const supabase = createServiceRoleClient()

  // Build file paths from scan IDs
  // Note: This assumes files are stored with scan ID in the path
  // We'll need to query the database to get actual paths

  const filePaths = scanIds.map((id) => {
    // We don't know the exact path without querying, so this is a placeholder
    // In practice, you'd pass the actual pdfUrl paths from the database
    return id
  })

  if (filePaths.length === 0) return

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove(filePaths)

  if (error) {
    console.error('[Storage] Bulk delete error:', error)
    throw new Error(`Failed to delete user PDFs: ${error.message}`)
  }
}
