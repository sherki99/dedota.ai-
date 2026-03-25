// ============================================
// Structured Logger - DEDOTTO.ai
// Replaces console.log with structured logging
// ============================================

// Cast NODE_ENV to string to avoid Next.js strict typing issues
const NODE_ENV = process.env.NODE_ENV as string | undefined
const isProduction = NODE_ENV === 'production'

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
  [key: string]: unknown
}

interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: LogContext
  error?: {
    name: string
    message: string
    stack?: string
  }
}

// Determine log level from environment
const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const currentLevel = (process.env.LOG_LEVEL as LogLevel) ||
  (isProduction ? 'info' : 'debug')

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel]
}

function formatEntry(entry: LogEntry): string {
  if (isProduction) {
    // JSON format for production (easier to parse in log aggregators)
    return JSON.stringify(entry)
  }

  // Pretty format for development
  const { timestamp, level, message, context, error } = entry
  const levelColors: Record<LogLevel, string> = {
    debug: '\x1b[36m', // cyan
    info: '\x1b[32m',  // green
    warn: '\x1b[33m',  // yellow
    error: '\x1b[31m', // red
  }
  const reset = '\x1b[0m'
  const color = levelColors[level]

  let output = `${color}[${level.toUpperCase()}]${reset} ${timestamp} - ${message}`

  if (context && Object.keys(context).length > 0) {
    output += ` ${JSON.stringify(context)}`
  }

  if (error) {
    output += `\n  Error: ${error.message}`
    if (error.stack && !isProduction) {
      output += `\n  Stack: ${error.stack}`
    }
  }

  return output
}

function createLogEntry(
  level: LogLevel,
  message: string,
  context?: LogContext,
  error?: Error
): LogEntry {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
  }

  if (context) {
    entry.context = context
  }

  if (error) {
    entry.error = {
      name: error.name,
      message: error.message,
      stack: error.stack,
    }
  }

  return entry
}

function log(level: LogLevel, message: string, context?: LogContext, error?: Error): void {
  if (!shouldLog(level)) return

  const entry = createLogEntry(level, message, context, error)
  const formatted = formatEntry(entry)

  switch (level) {
    case 'error':
      console.error(formatted)
      break
    case 'warn':
      console.warn(formatted)
      break
    default:
      console.log(formatted)
  }

  // TODO: Send to external logging service (Sentry, LogTail, etc.)
  // if (process.env.NODE_ENV === 'production') {
  //   sendToExternalService(entry)
  // }
}

// Helper to detect if value is an Error
function isError(value: unknown): value is Error {
  return value instanceof Error
}

// Logger instance
export const logger = {
  debug: (message: string, context?: LogContext) => log('debug', message, context),
  info: (message: string, context?: LogContext) => log('info', message, context),
  warn: (message: string, context?: LogContext) => log('warn', message, context),
  // Error accepts either (message, error) or (message, context, error)
  error: (message: string, errorOrContext?: Error | LogContext, error?: Error) => {
    if (isError(errorOrContext)) {
      log('error', message, undefined, errorOrContext)
    } else {
      log('error', message, errorOrContext, error)
    }
  },
}

// Scoped logger for specific modules
export function createLogger(scope: string) {
  return {
    debug: (message: string, context?: LogContext) =>
      logger.debug(`[${scope}] ${message}`, context),
    info: (message: string, context?: LogContext) =>
      logger.info(`[${scope}] ${message}`, context),
    warn: (message: string, context?: LogContext) =>
      logger.warn(`[${scope}] ${message}`, context),
    error: (message: string, errorOrContext?: Error | LogContext, error?: Error) =>
      logger.error(`[${scope}] ${message}`, errorOrContext, error),
  }
}

export default logger
