// ============================================
// API Response Utilities - DEDOTTO.ai
// Standardized API response formats
// ============================================

import { NextResponse } from 'next/server'

// Error codes for consistent error handling
export const ErrorCodes = {
  // Auth errors (401)
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  SESSION_EXPIRED: 'SESSION_EXPIRED',

  // Forbidden errors (403)
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',

  // Not found errors (404)
  NOT_FOUND: 'NOT_FOUND',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  SCAN_NOT_FOUND: 'SCAN_NOT_FOUND',

  // Validation errors (400)
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',

  // Payment errors (402)
  PAYMENT_REQUIRED: 'PAYMENT_REQUIRED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  // Rate limit errors (429)
  RATE_LIMITED: 'RATE_LIMITED',

  // Server errors (500)
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',

  // Service unavailable (503)
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  MAINTENANCE: 'MAINTENANCE',
} as const

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes]

// Response interfaces
interface SuccessResponse<T> {
  success: true
  data: T
}

interface ErrorResponse {
  success: false
  error: {
    code: ErrorCode
    message: string
    details?: unknown
  }
}

type ApiResponse<T> = SuccessResponse<T> | ErrorResponse

// Success response helper
export function success<T>(data: T, status = 200): NextResponse<SuccessResponse<T>> {
  return NextResponse.json({ success: true, data }, { status })
}

// Error response helper
export function error(
  code: ErrorCode,
  message: string,
  status: number,
  details?: unknown
): NextResponse<ErrorResponse> {
  const errorBody: ErrorResponse['error'] = {
    code,
    message,
  }

  if (details !== undefined) {
    errorBody.details = details
  }

  return NextResponse.json(
    {
      success: false,
      error: errorBody,
    },
    { status }
  )
}

// Common error responses
export const ApiErrors = {
  unauthorized: (message = 'Non autenticato') =>
    error(ErrorCodes.UNAUTHORIZED, message, 401),

  forbidden: (message = 'Accesso negato') =>
    error(ErrorCodes.FORBIDDEN, message, 403),

  notFound: (message = 'Risorsa non trovata') =>
    error(ErrorCodes.NOT_FOUND, message, 404),

  userNotFound: () =>
    error(ErrorCodes.USER_NOT_FOUND, 'Utente non trovato', 404),

  scanNotFound: () =>
    error(ErrorCodes.SCAN_NOT_FOUND, 'Scansione non trovata', 404),

  validationError: (message: string, details?: unknown) =>
    error(ErrorCodes.VALIDATION_ERROR, message, 400, details),

  invalidInput: (message = 'Input non valido') =>
    error(ErrorCodes.INVALID_INPUT, message, 400),

  missingField: (field: string) =>
    error(ErrorCodes.MISSING_REQUIRED_FIELD, `Campo richiesto: ${field}`, 400),

  paymentRequired: (message = 'Pagamento richiesto') =>
    error(ErrorCodes.PAYMENT_REQUIRED, message, 402),

  rateLimited: (retryAfter: number) =>
    error(ErrorCodes.RATE_LIMITED, `Troppe richieste. Riprova tra ${retryAfter} secondi`, 429),

  internalError: (message = 'Errore interno del server') =>
    error(ErrorCodes.INTERNAL_ERROR, message, 500),

  serviceUnavailable: (message = 'Servizio temporaneamente non disponibile') =>
    error(ErrorCodes.SERVICE_UNAVAILABLE, message, 503),
}

// Type guard for checking response type
export function isSuccessResponse<T>(response: ApiResponse<T>): response is SuccessResponse<T> {
  return response.success === true
}

export function isErrorResponse<T>(response: ApiResponse<T>): response is ErrorResponse {
  return response.success === false
}
