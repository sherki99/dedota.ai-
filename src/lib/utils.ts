// ============================================
// Utility Functions - DEDOTTO.ai
// Common utilities for date, tax, validation
// ============================================

// ============================================
// DATE UTILITIES (I15)
// ============================================

const DATE_LOCALE = 'it-IT'

/**
 * Format date in Italian locale
 * @param date - Date to format
 * @param style - 'short' | 'medium' | 'long' | 'full'
 */
export function formatDate(
  date: Date | string | number,
  style: 'short' | 'medium' | 'long' | 'full' = 'medium'
): string {
  const d = new Date(date)
  return new Intl.DateTimeFormat(DATE_LOCALE, { dateStyle: style }).format(d)
}

/**
 * Format date and time in Italian locale
 */
export function formatDateTime(
  date: Date | string | number,
  dateStyle: 'short' | 'medium' | 'long' = 'medium',
  timeStyle: 'short' | 'medium' = 'short'
): string {
  const d = new Date(date)
  return new Intl.DateTimeFormat(DATE_LOCALE, { dateStyle, timeStyle }).format(d)
}

/**
 * Format relative time (e.g., "2 giorni fa")
 */
export function formatRelativeTime(date: Date | string | number): string {
  const d = new Date(date)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  const rtf = new Intl.RelativeTimeFormat(DATE_LOCALE, { numeric: 'auto' })

  if (diffDays > 0) return rtf.format(-diffDays, 'day')
  if (diffHours > 0) return rtf.format(-diffHours, 'hour')
  if (diffMins > 0) return rtf.format(-diffMins, 'minute')
  return 'adesso'
}

/**
 * Get ISO date string (YYYY-MM-DD)
 */
export function toISODateString(date: Date): string {
  return date.toISOString().split('T')[0]
}

// ============================================
// TAX YEAR UTILITIES (I21)
// ============================================

/**
 * Get current fiscal year
 * Uses env var if set, otherwise current year
 */
export function getCurrentFiscalYear(): number {
  const envYear = process.env.DEFAULT_ANNO_FISCALE
  if (envYear) {
    const parsed = parseInt(envYear, 10)
    if (!isNaN(parsed) && parsed >= 2020 && parsed <= 2030) {
      return parsed
    }
  }
  return new Date().getFullYear()
}

/**
 * Check if a date falls within a fiscal year
 */
export function isInFiscalYear(date: Date, fiscalYear: number): boolean {
  return date.getFullYear() === fiscalYear
}

/**
 * Get valid fiscal year range for deductions
 * Italian tax law allows deductions for current year - 5 years
 */
export function getValidFiscalYearRange(): { min: number; max: number } {
  const current = getCurrentFiscalYear()
  return {
    min: current - 5,
    max: current,
  }
}

// ============================================
// CONFIDENCE THRESHOLD UTILITIES (I23)
// ============================================

// Single source of truth for confidence thresholds
const DEFAULT_OCR_CONFIDENCE = 0.7
const DEFAULT_LLM_CONFIDENCE = 0.8

/**
 * Get OCR confidence threshold from env or default
 */
export function getOCRConfidenceThreshold(): number {
  const envThreshold = process.env.OCR_CONFIDENCE_THRESHOLD
  if (envThreshold) {
    const parsed = parseFloat(envThreshold)
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
      return parsed
    }
  }
  return DEFAULT_OCR_CONFIDENCE
}

/**
 * Get LLM confidence threshold from env or default
 */
export function getLLMConfidenceThreshold(): number {
  const envThreshold = process.env.LLM_CONFIDENCE_THRESHOLD
  if (envThreshold) {
    const parsed = parseFloat(envThreshold)
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
      return parsed
    }
  }
  return DEFAULT_LLM_CONFIDENCE
}

/**
 * Check if confidence meets threshold
 */
export function meetsConfidenceThreshold(
  confidence: number,
  type: 'ocr' | 'llm' = 'ocr'
): boolean {
  const threshold = type === 'ocr' ? getOCRConfidenceThreshold() : getLLMConfidenceThreshold()
  return confidence >= threshold
}

// ============================================
// AMOUNT UTILITIES (I25)
// ============================================

/**
 * Parse amount string to number (handles Italian format)
 * e.g., "1.234,56" -> 1234.56
 */
export function parseAmount(amountString: string): number | null {
  if (!amountString) return null

  // Remove currency symbols and whitespace
  let cleaned = amountString.replace(/[€$\s]/g, '').trim()

  // Handle Italian format (1.234,56) vs US format (1,234.56)
  // If has both . and ,, determine format by position
  const dotIndex = cleaned.lastIndexOf('.')
  const commaIndex = cleaned.lastIndexOf(',')

  if (dotIndex > -1 && commaIndex > -1) {
    if (commaIndex > dotIndex) {
      // Italian format: 1.234,56
      cleaned = cleaned.replace(/\./g, '').replace(',', '.')
    } else {
      // US format: 1,234.56
      cleaned = cleaned.replace(/,/g, '')
    }
  } else if (commaIndex > -1) {
    // Only comma - could be Italian decimal
    cleaned = cleaned.replace(',', '.')
  }

  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? null : parsed
}

/**
 * Format amount as currency (Italian format)
 */
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat(DATE_LOCALE, {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

/**
 * Validate amount is within reasonable range
 */
export function isValidAmount(amount: number): boolean {
  return amount > 0 && amount <= 1_000_000
}

// ============================================
// NULL HANDLING UTILITIES (I16)
// ============================================

/**
 * Check if value is null or undefined
 */
export function isNullish(value: unknown): value is null | undefined {
  return value == null
}

/**
 * Check if value is empty (null, undefined, empty string, empty array)
 */
export function isEmpty(value: unknown): boolean {
  if (value == null) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  return false
}

/**
 * Get value or default if nullish
 */
export function getOrDefault<T>(value: T | null | undefined, defaultValue: T): T {
  return value ?? defaultValue
}

// ============================================
// STRING UTILITIES
// ============================================

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength - 3) + '...'
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

/**
 * Generate a simple ID (not for cryptographic use)
 */
export function generateId(prefix = ''): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`
}
