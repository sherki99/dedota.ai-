// ============================================
// Constants - DEDOTTO.ai
// Centralized configuration values
// ============================================

// ============================================
// OCR & Processing
// ============================================

/** Minimum confidence threshold for OCR results (0-1) */
export const OCR_CONFIDENCE_THRESHOLD = 0.8

/** Minimum confidence to trigger LLM fallback */
export const LLM_FALLBACK_THRESHOLD = 0.6

/** Maximum file size for uploads (10MB) */
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024

/** Supported image formats for OCR */
export const SUPPORTED_IMAGE_FORMATS = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']

/** Supported document formats */
export const SUPPORTED_DOCUMENT_FORMATS = ['application/pdf', ...SUPPORTED_IMAGE_FORMATS]

// ============================================
// PDF Generation
// ============================================

/** PDF page dimensions (A4 in points) */
export const PDF_A4_WIDTH = 595.28
export const PDF_A4_HEIGHT = 841.89

/** PDF margins in points */
export const PDF_MARGIN_TOP = 50
export const PDF_MARGIN_BOTTOM = 50
export const PDF_MARGIN_LEFT = 50
export const PDF_MARGIN_RIGHT = 50

// ============================================
// Pagination
// ============================================

/** Default page size for list queries */
export const DEFAULT_PAGE_SIZE = 10

/** Maximum page size allowed */
export const MAX_PAGE_SIZE = 100

// ============================================
// Rate Limiting
// ============================================

/** Rate limit for scan endpoint (requests per minute) */
export const RATE_LIMIT_SCAN = 10

/** Rate limit for payment endpoints (requests per minute) */
export const RATE_LIMIT_PAYMENT = 20

/** Rate limit for general API (requests per minute) */
export const RATE_LIMIT_API = 100

/** Rate limit for auth endpoints (requests per 5 minutes) */
export const RATE_LIMIT_AUTH = 5

// ============================================
// Fiscal Rules (IRPEF 2025/2026)
// ============================================

/** Franchigia spese sanitarie (minimum before deduction applies) */
export const FRANCHIGIA_SANITARIE = 129.11

/** Maximum deductible for education expenses per child */
export const LIMITE_ISTRUZIONE = 800

/** Maximum deductible for mortgage interest */
export const LIMITE_MUTUO = 4000

/** Maximum for renovation bonus (total over 10 years) */
export const LIMITE_RISTRUTTURAZIONE = 96000

/** Maximum for furniture bonus */
export const LIMITE_MOBILI = 8000

/** Maximum for funeral expenses */
export const LIMITE_FUNEBRI = 1550

/** Maximum for veterinary expenses */
export const LIMITE_VETERINARIE = 550

/** Number of years for renovation deduction */
export const ANNI_RISTRUTTURAZIONE = 10

// ============================================
// Deduction Percentages
// ============================================

/** Standard IRPEF deduction percentage */
export const DETRAZIONE_STANDARD = 0.19

/** Renovation bonus percentage */
export const DETRAZIONE_RISTRUTTURAZIONE = 0.50

/** Ecobonus standard percentage */
export const DETRAZIONE_ECOBONUS_50 = 0.50

/** Ecobonus enhanced percentage */
export const DETRAZIONE_ECOBONUS_65 = 0.65

/** Superbonus percentage (where still applicable) */
export const DETRAZIONE_SUPERBONUS = 0.70

/** Donation deduction percentage */
export const DETRAZIONE_DONAZIONI = 0.26

// ============================================
// Pricing
// ============================================

/** Price for PDF download in cents */
export const PDF_PRICE_CENTS = 499

/** Currency code */
export const CURRENCY = 'eur'

// ============================================
// Timeouts & Delays
// ============================================

/** OCR processing timeout in ms */
export const OCR_TIMEOUT_MS = 60000

/** LLM API timeout in ms */
export const LLM_TIMEOUT_MS = 30000

/** Session expiry in seconds (24 hours) */
export const SESSION_EXPIRY_SECONDS = 86400

/** Email rate limit delay in ms */
export const EMAIL_RATE_LIMIT_MS = 100

// ============================================
// Validation
// ============================================

/** Minimum password length */
export const MIN_PASSWORD_LENGTH = 8

/** Maximum email length */
export const MAX_EMAIL_LENGTH = 254

/** Maximum description length */
export const MAX_DESCRIPTION_LENGTH = 500

// ============================================
// Feature Flags
// ============================================

/** Enable LLM fallback for OCR */
export const FEATURE_LLM_FALLBACK = process.env.LLM_ENABLED === 'true'

/** Enable email reminders */
export const FEATURE_EMAIL_REMINDERS = !!process.env.SENDGRID_API_KEY

/** Enable Stripe payments */
export const FEATURE_PAYMENTS = !!process.env.STRIPE_SECRET_KEY
