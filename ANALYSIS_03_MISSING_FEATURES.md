# DEDOTTO.ai - Missing Features & Incomplete Implementations

> **Status:** Feature Gap Analysis
> **Total Missing Features:** 25
> **Last Updated:** 2026-01-23

---

## Critical Missing (Pre-Launch Required)

### M1: Error Boundaries for React Components

**Priority:** 🔴 Critical
**Effort:** 2-4 hours
**Impact:** App crashes show white screen

**Current State:** No error boundaries implemented. Any component error crashes entire app.

**Needed:**
```typescript
// src/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // Log to error service
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />
    }
    return this.props.children
  }
}
```

**Where to Add:**
- Wrap `<Dashboard />`
- Wrap `<ScanResults />`
- Wrap `<PaymentForm />`

---

### M2: 404 Not Found Page

**Priority:** 🔴 Critical
**Effort:** 1 hour
**Files Needed:** `src/app/not-found.tsx`

**Current State:** Missing pages show Next.js default error.

**Needed:**
```typescript
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900">404</h1>
        <p className="text-gray-600 mt-4">Pagina non trovata</p>
        <a href="/" className="mt-8 inline-block text-green-600">
          Torna alla home
        </a>
      </div>
    </div>
  )
}
```

---

### M3: Environment Validation on Startup

**Priority:** 🔴 Critical
**Effort:** 2 hours
**Impact:** App fails silently with missing env vars

**Current State:** Missing env vars cause runtime errors.

**Needed:**
```typescript
// src/lib/env.ts
import { z } from 'zod'

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().startsWith('sk_'),
  // ... all required vars
})

export const env = envSchema.parse(process.env)
```

---

### M4: Rate Limiting Middleware

**Priority:** 🔴 Critical
**Effort:** 4-6 hours
**Impact:** API abuse, cost overruns

**Current State:** No rate limiting on any endpoint.

**Vulnerable Endpoints:**
- `/api/scan` - CPU intensive OCR
- `/api/payment/*` - Financial operations
- `/api/cron/*` - Email sending

**Needed:**
```typescript
// src/middleware.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
})

export async function middleware(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1'
  const { success } = await ratelimit.limit(ip)

  if (!success) {
    return new Response('Too Many Requests', { status: 429 })
  }
}
```

---

### M5: CORS Configuration

**Priority:** 🟠 High
**Effort:** 1 hour
**Impact:** API security

**Current State:** Default Next.js CORS (permissive).

**Needed in `next.config.js`:**
```javascript
async headers() {
  return [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: process.env.NEXT_PUBLIC_APP_URL },
        { key: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' },
        { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
      ],
    },
  ]
}
```

---

## Important Missing (Post-Launch Sprint 1)

### M6: User Profile Page

**Priority:** 🟠 High
**Effort:** 4-6 hours
**Files Needed:** `src/app/profile/page.tsx`

**Current State:** No way for users to:
- View/edit profile
- See subscription status
- Manage email preferences (except unsubscribe link)
- Delete account

**Needed Features:**
- Email display (read-only, from Supabase)
- Premium status badge
- Reminder opt-in toggle
- Account deletion button
- Export data button (GDPR)

---

### M7: Scan History Page

**Priority:** 🟠 High
**Effort:** 6-8 hours
**Files Needed:** `src/app/history/page.tsx`

**Current State:** Users can't see past scans.

**Needed Features:**
- List of all user's scans
- Date, total detrazione, status per scan
- Filter by year, payment status
- Re-download PDF for paid scans
- Delete individual scans

---

### M8: Structured Logging

**Priority:** 🟠 High
**Effort:** 4-6 hours
**Impact:** Debugging, monitoring

**Current State:** `console.log` everywhere.

**Needed:**
```typescript
// src/lib/logger.ts
import pino from 'pino'

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty', // dev only
  },
})

// Usage
logger.info({ scanId, userId }, 'Scan started')
logger.error({ error, scanId }, 'OCR failed')
```

**Replace all `console.log` with structured logger.**

---

### M9: Database Indexes

**Priority:** 🟠 High
**Effort:** 2 hours
**Impact:** Query performance

**Current State:** Only primary keys indexed.

**Needed in `schema.prisma`:**
```prisma
model Scan {
  // ... fields

  @@index([userId])
  @@index([createdAt])
  @@index([paymentStatus])
}

model Detrazione {
  @@index([scanId])
  @@index([categoria])
}

model User {
  @@index([email])
  @@index([supabaseId])
}
```

---

### M10: Mobile Navigation Menu

**Priority:** 🟠 High
**Effort:** 2-3 hours
**Impact:** Mobile UX

**Current State:** No hamburger menu on mobile. Navigation links hidden.

**Needed:**
- Hamburger icon in header
- Slide-out menu
- Close on outside click
- Accessible (ARIA labels)

---

## Nice to Have (Quarterly Roadmap)

### M11: i18n/Translations System

**Priority:** 🟡 Medium
**Effort:** 8-12 hours

**Current State:** All strings hardcoded in Italian.

**Options:**
- next-intl
- react-i18next
- Custom solution

---

### M12: PWA Service Worker

**Priority:** 🟡 Medium
**Effort:** 4-6 hours
**Files Needed:** `public/sw.js`, manifest updates

**Current State:** Manifest exists but no offline support.

**Needed:**
- Cache static assets
- Offline fallback page
- Background sync for scans
- Push notification support

---

### M13: Dark Mode Support

**Priority:** 🟡 Medium
**Effort:** 6-8 hours

**Current State:** Light mode only.

**Needed:**
- CSS variables for colors
- System preference detection
- Toggle in header/profile
- Persist preference

---

### M14: Loading Skeletons

**Priority:** 🟡 Medium
**Effort:** 3-4 hours

**Current State:** Generic spinner or nothing.

**Needed for:**
- Dashboard scan list
- Profile page
- History page
- Payment form

---

### M15: Toast Notifications

**Priority:** 🟡 Medium
**Effort:** 2-3 hours

**Current State:** Inline error messages only.

**Needed:**
- Success toasts (scan complete, payment successful)
- Error toasts (network error, validation failed)
- Auto-dismiss after 5s
- Manual dismiss

**Library options:** react-hot-toast, sonner, custom

---

### M16: Drag & Drop File Upload

**Priority:** 🟡 Medium
**Effort:** 3-4 hours

**Current State:** Click-to-upload only.

**Needed:**
- Drop zone visual indicator
- Multi-file drop
- File type validation on drop
- Progress indicator

---

### M17: Receipt Preview Before Scan

**Priority:** 🟡 Medium
**Effort:** 2-3 hours

**Current State:** Image uploads directly to OCR.

**Needed:**
- Preview uploaded image
- Basic crop/rotate tools
- Confirm before processing
- Cancel option

---

### M18: Export to Excel/CSV

**Priority:** 🟡 Medium
**Effort:** 4-6 hours

**Current State:** PDF only.

**Needed:**
- Export detrazioni as CSV
- Export as Excel (.xlsx)
- Bulk export for history

---

### M19: Duplicate Detection

**Priority:** 🟡 Medium
**Effort:** 6-8 hours

**Current State:** Devils Advocate warns about potential duplicates but doesn't prevent.

**Needed:**
- Hash uploaded images
- Compare with previous scans
- Warn before processing duplicates
- Option to proceed anyway

---

### M20: Scan Quality Feedback

**Priority:** 🟡 Medium
**Effort:** 4-6 hours

**Current State:** No feedback on why OCR failed.

**Needed:**
- Detect blurry images
- Detect low contrast
- Suggest retake with tips
- Show confidence score

---

## Technical Debt (Ongoing)

### M21: API Response Standardization

**Effort:** 4-6 hours

**Current State:** Inconsistent response formats across endpoints.

**Needed:**
```typescript
// Standard success
{ success: true, data: {...} }

// Standard error
{ success: false, error: { code: 'ERR_CODE', message: '...' } }
```

---

### M22: Component Documentation

**Effort:** 8-12 hours

**Current State:** No Storybook, no component docs.

**Needed:**
- Storybook setup
- Document all components
- Usage examples
- Prop documentation

---

### M23: Unit Tests

**Effort:** 16-24 hours

**Current State:** No tests.

**Priority Files:**
- `src/lib/irpef-rules.ts`
- `src/lib/devils-advocate.ts`
- `src/lib/ocr-processor.ts`
- `src/lib/pdf-service.ts`

---

### M24: E2E Tests

**Effort:** 12-16 hours

**Current State:** No E2E tests.

**Priority Flows:**
- Upload → Scan → View Results
- Guest → Login → Save
- Scan → Pay → Download PDF

**Tools:** Playwright recommended

---

### M25: API Documentation

**Effort:** 4-6 hours

**Current State:** No API docs.

**Needed:**
- OpenAPI/Swagger spec
- Interactive API explorer
- Authentication docs
- Rate limit docs

---

## Implementation Priority Matrix

```
                    IMPACT
                High    Low
         ┌────────┬────────┐
    High │ M1-M5  │ M11-M13│
EFFORT   │ M6-M10 │        │
         ├────────┼────────┤
    Low  │ M14-M20│ M21-M25│
         │        │        │
         └────────┴────────┘

Do First: M1-M5 (Critical, manageable effort)
Do Next: M6-M10 (Important for UX)
Plan For: M11-M20 (Nice to have)
Ongoing: M21-M25 (Tech debt)
```

---

## Effort Summary

| Category | Items | Total Effort |
|----------|-------|--------------|
| Critical | M1-M5 | 10-15 hours |
| Important | M6-M10 | 18-25 hours |
| Nice to Have | M11-M20 | 40-55 hours |
| Tech Debt | M21-M25 | 44-64 hours |
| **Total** | 25 | **112-159 hours** |
