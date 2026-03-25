// ============================================
// Zod Schemas - DEDOTTO.ai
// Runtime validation for data structures
// ============================================

import { z } from 'zod'

// ============================================
// Detrazione Schemas
// ============================================

export const DetrazioneSchema = z.object({
  detrazione: z.string().min(1, 'Nome detrazione richiesto'),
  importoSpeso: z.number().positive('Importo deve essere positivo'),
  recuperabile: z.number().min(0, 'Recuperabile non può essere negativo'),
  percentuale: z.number().min(0).max(100).optional(),
  categoria: z.string().optional(),
  note: z.string().optional(),
  motivo: z.string().optional(),
  annoCompetenza: z.number().int().min(2020).max(2030).optional(),
  rateResidue: z.number().int().min(0).optional(),
})

export type Detrazione = z.infer<typeof DetrazioneSchema>

export const DetrazioniArraySchema = z.array(DetrazioneSchema)

// ============================================
// Scan Schemas
// ============================================

export const ScanInputSchema = z.object({
  imageBase64: z.string().min(1, 'Immagine richiesta'),
  fileName: z.string().optional(),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']).optional(),
})

export const ScanResultSchema = z.object({
  success: z.boolean(),
  detrazioni: DetrazioniArraySchema,
  totaleRecuperabile: z.number(),
  rawText: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
  warnings: z.array(z.object({
    type: z.string(),
    severity: z.enum(['error', 'warning', 'info']),
    title: z.string(),
    message: z.string(),
  })).optional(),
})

// ============================================
// Payment Schemas
// ============================================

export const PaymentInputSchema = z.object({
  scanId: z.string().cuid('ID scansione non valido'),
  totaleRecuperabile: z.number().positive().optional(),
})

export const PaymentStatusSchema = z.enum(['pending', 'completed', 'failed', 'refunded'])

// ============================================
// User Schemas
// ============================================

export const UserUpdateSchema = z.object({
  reminderOptIn: z.boolean().optional(),
  gdprConsent: z.boolean().optional(),
})

export const EmailSchema = z.string().email('Email non valida').max(254)

// ============================================
// OCR Result Schemas
// ============================================

export const OCRResultSchema = z.object({
  text: z.string(),
  confidence: z.number().min(0).max(1),
  blocks: z.array(z.object({
    text: z.string(),
    confidence: z.number(),
    boundingBox: z.object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
    }).optional(),
  })).optional(),
})

// ============================================
// API Request Schemas
// ============================================

export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(10),
})

export const DateRangeSchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
}).refine(
  (data) => {
    if (data.from && data.to) {
      return data.from <= data.to
    }
    return true
  },
  { message: 'Data inizio deve essere prima della data fine' }
)

// ============================================
// Validation Helpers
// ============================================

/**
 * Safely parse data with a Zod schema
 * Returns { success: true, data } or { success: false, errors }
 */
export function safeParse<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: true
  data: T
} | {
  success: false
  errors: z.ZodError['errors']
} {
  const result = schema.safeParse(data)

  if (result.success) {
    return { success: true, data: result.data }
  }

  return { success: false, errors: result.error.errors }
}

/**
 * Format Zod errors for API response
 */
export function formatZodErrors(errors: z.ZodError['errors']): string {
  return errors
    .map((err) => {
      const path = err.path.join('.')
      return path ? `${path}: ${err.message}` : err.message
    })
    .join(', ')
}
