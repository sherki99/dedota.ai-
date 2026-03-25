// ============================================
// Rate Limiting - DEDOTTO.ai
// Simple in-memory rate limiter for API routes
// ============================================

interface RateLimitRecord {
  count: number
  resetTime: number
}

// In-memory store (for single server instance)
// For production with multiple instances, use Redis
const rateLimitStore = new Map<string, RateLimitRecord>()

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now()
  const entries = Array.from(rateLimitStore.entries())
  for (let i = 0; i < entries.length; i++) {
    const [key, record] = entries[i]
    if (record.resetTime < now) {
      rateLimitStore.delete(key)
    }
  }
}, 60000) // Clean every minute

export interface RateLimitConfig {
  // Maximum requests in the window
  limit: number
  // Window duration in seconds
  windowSeconds: number
}

export interface RateLimitResult {
  success: boolean
  remaining: number
  resetIn: number // seconds until reset
}

// Default configurations for different endpoints
export const RATE_LIMITS = {
  // Scan endpoint - CPU intensive
  scan: { limit: 10, windowSeconds: 60 },
  // Payment endpoints - sensitive
  payment: { limit: 20, windowSeconds: 60 },
  // PDF generation - moderate
  pdf: { limit: 30, windowSeconds: 60 },
  // Auth endpoints - prevent brute force
  auth: { limit: 5, windowSeconds: 300 },
  // General API - lenient
  api: { limit: 100, windowSeconds: 60 },
} as const

/**
 * Check rate limit for a given identifier
 * @param identifier - Unique identifier (e.g., IP + endpoint)
 * @param config - Rate limit configuration
 * @returns Rate limit check result
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now()
  const windowMs = config.windowSeconds * 1000
  const resetTime = now + windowMs

  const existing = rateLimitStore.get(identifier)

  // First request or window expired
  if (!existing || existing.resetTime < now) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime,
    })
    return {
      success: true,
      remaining: config.limit - 1,
      resetIn: config.windowSeconds,
    }
  }

  // Within existing window
  if (existing.count >= config.limit) {
    const resetIn = Math.ceil((existing.resetTime - now) / 1000)
    return {
      success: false,
      remaining: 0,
      resetIn,
    }
  }

  // Increment counter
  existing.count++
  return {
    success: true,
    remaining: config.limit - existing.count,
    resetIn: Math.ceil((existing.resetTime - now) / 1000),
  }
}

/**
 * Get client IP from request headers
 * Handles various proxy configurations
 */
export function getClientIP(request: Request): string {
  // Check various headers used by proxies
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) {
    // Take first IP in list (original client)
    return forwardedFor.split(',')[0].trim()
  }

  const realIP = request.headers.get('x-real-ip')
  if (realIP) {
    return realIP
  }

  // Vercel-specific
  const vercelIP = request.headers.get('x-vercel-forwarded-for')
  if (vercelIP) {
    return vercelIP.split(',')[0].trim()
  }

  // Fallback
  return 'unknown'
}

/**
 * Create rate limit identifier from request
 */
export function createRateLimitKey(
  request: Request,
  endpoint: string
): string {
  const ip = getClientIP(request)
  return `${ip}:${endpoint}`
}

/**
 * Rate limit response helper
 */
export function rateLimitResponse(result: RateLimitResult): Response {
  return new Response(
    JSON.stringify({
      error: 'Troppo richieste. Riprova tra poco.',
      retryAfter: result.resetIn,
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': result.resetIn.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': result.resetIn.toString(),
      },
    }
  )
}

/**
 * Wrapper to apply rate limiting to a handler
 */
export function withRateLimit<T extends (...args: unknown[]) => Promise<Response>>(
  handler: T,
  config: RateLimitConfig,
  getKey: (request: Request) => string
): T {
  return (async (...args: unknown[]) => {
    const request = args[0] as Request
    const key = getKey(request)
    const result = checkRateLimit(key, config)

    if (!result.success) {
      return rateLimitResponse(result)
    }

    const response = await handler(...args)

    // Add rate limit headers to response
    const newResponse = new Response(response.body, response)
    newResponse.headers.set('X-RateLimit-Remaining', result.remaining.toString())
    newResponse.headers.set('X-RateLimit-Reset', result.resetIn.toString())

    return newResponse
  }) as T
}
