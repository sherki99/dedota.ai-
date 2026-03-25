# DEDOTTO.ai - Code Incongruences & Quality Issues

> **Status:** Technical Debt Analysis
> **Total Issues:** 30
> **Last Updated:** 2026-01-23

---

## Type & Interface Issues

### I1: Duplicated Warning Type Definition

**Severity:** 🟡 Medium
**Files:**
- `src/types/index.ts:50-60`
- `src/lib/devils-advocate.ts:5-15`

**Issue:** Warning type defined in both files.

**Current State:**
```typescript
// types/index.ts
export interface Warning {
  type: WarningType
  severity: 'error' | 'warning' | 'info'
  // ...
}

// devils-advocate.ts
export interface Warning {
  type: WarningType
  severity: 'error' | 'warning' | 'info'
  // ...
}
```

**Fix:** Remove from devils-advocate.ts, import from types/index.ts

---

### I2: Detrazione Type Safety Bypassed

**Severity:** 🟠 High
**File:** `src/app/api/scan/route.ts:89`

**Issue:** Type casting bypasses safety:
```typescript
const detrazione = ocrResult as unknown as Detrazione
```

**Impact:** Runtime errors if OCR returns unexpected shape.

**Fix:** Use Zod validation:
```typescript
import { DetrazioneSchema } from '@/types/schemas'

const parseResult = DetrazioneSchema.safeParse(ocrResult)
if (!parseResult.success) {
  return NextResponse.json({ error: 'Invalid OCR result' }, { status: 400 })
}
const detrazione = parseResult.data
```

---

### I3: Inconsistent Enum Definitions

**Severity:** 🟡 Medium
**Files:** Multiple

**Issue:** Same concepts defined differently:

```typescript
// In Prisma schema
enum PaymentStatus { pending, completed, failed, refunded }

// In types/index.ts
type PaymentStatus = 'pending' | 'paid' | 'failed'  // 'paid' vs 'completed'

// In webhook
status: 'paid'  // Doesn't match Prisma enum!
```

**Fix:** Single source of truth, generate types from Prisma.

---

### I4: Optional vs Required Field Mismatch

**Severity:** 🟡 Medium
**Files:**
- `src/types/index.ts` - Some fields optional
- `src/lib/pdf-service.ts` - Assumes fields exist

**Issue:**
```typescript
// Type definition
interface Detrazione {
  descrizione?: string  // Optional
}

// Usage (no check)
doc.text(detrazione.descrizione, 50, y)  // May be undefined!
```

**Fix:** Either make required or add null checks:
```typescript
doc.text(detrazione.descrizione ?? 'N/A', 50, y)
```

---

## API Response Inconsistencies

### I5: Error Response Format Varies

**Severity:** 🟠 High
**Files:** All API routes

**Issue:** Different error formats across endpoints:

```typescript
// scan/route.ts
return NextResponse.json({ error: 'message' }, { status: 400 })

// payment/route.ts
return NextResponse.json({ success: false, error: 'message' })

// webhook/route.ts
return new Response('Error', { status: 500 })
```

**Fix:** Standardize all responses:
```typescript
// Success
{ success: true, data: {...} }

// Error
{ success: false, error: { code: 'ERROR_CODE', message: 'Human readable' } }
```

---

### I6: HTTP Status Code Inconsistency

**Severity:** 🟡 Medium
**Files:** API routes

**Issue:**
- Some return 400 for auth errors (should be 401)
- Some return 500 for client errors (should be 400)
- Some return 200 with error in body

**Examples:**
```typescript
// Returns 500 for missing user (should be 401)
if (!user) {
  return NextResponse.json({ error: 'User not found' }, { status: 500 })
}

// Returns 200 with error (should be 4xx)
return NextResponse.json({ success: false, error: 'Invalid input' })
```

---

## UI/UX Inconsistencies

### I7: Button Style Variations

**Severity:** 🟡 Low
**Files:** Multiple components

**Issue:** Inconsistent border-radius:
```tsx
// page.tsx (landing)
className="rounded-2xl"

// auth/page.tsx
className="rounded-lg"

// dashboard/page.tsx
className="rounded-[2rem]"

// components/WarningsPanel.tsx
className="rounded-md"
```

**Fix:** Define in Tailwind config:
```javascript
// tailwind.config.js
theme: {
  extend: {
    borderRadius: {
      'button': '0.75rem',  // Standardize
    }
  }
}
```

---

### I8: Color Scheme Inconsistency

**Severity:** 🟡 Low
**Files:** Multiple

**Issue:** Primary color varies:
```tsx
// Landing page
className="bg-green-600"  // Green

// Some buttons
className="bg-emerald-500"  // Emerald (different shade)

// Links
className="text-green-700"  // Different green
```

**Fix:** Use CSS variables:
```css
:root {
  --color-primary: #059669;  /* emerald-600 */
  --color-primary-hover: #047857;  /* emerald-700 */
}
```

---

### I9: Loading State Inconsistency

**Severity:** 🟡 Medium
**Files:** Pages and components

**Issue:** Different loading indicators:
```tsx
// auth/page.tsx
<Loader2 className="h-8 w-8 animate-spin" />

// dashboard/page.tsx
<div className="animate-pulse bg-gray-200" />

// Some components
"Caricamento..."  // Text only
```

**Fix:** Create shared LoadingSpinner component.

---

### I10: Spacing Inconsistency

**Severity:** 🟡 Low
**Files:** All pages

**Issue:**
```tsx
// Some pages
className="py-12 px-4"

// Others
className="p-8"

// Others
className="py-8 px-6"
```

**Fix:** Define layout presets:
```tsx
const pageContainer = "py-8 px-4 sm:px-6 lg:px-8"
```

---

## Code Quality Issues

### I11: Dead Code in Storage Service

**Severity:** 🟡 Medium
**File:** `src/lib/storage.ts`

**Issue:** Functions defined but never used:
```typescript
export async function deleteFile(path: string) { ... }
export async function listFiles(prefix: string) { ... }
```

**Action:** Remove or document as planned features.

---

### I12: Console.log in Production Code

**Severity:** 🟠 High
**Files:** Throughout codebase

**Count:** ~45 console.log statements

**Examples:**
```typescript
console.log('Processing scan:', scanId)
console.log('Payment completed')
console.error('OCR failed:', error)
```

**Fix:** Replace with structured logger (see Missing Features M8).

---

### I13: Hardcoded Magic Numbers

**Severity:** 🟡 Medium
**Files:** Multiple

**Examples:**
```typescript
// OCR confidence threshold
if (confidence < 0.8) { ... }  // Why 0.8?

// PDF dimensions
doc.addPage([595.28, 841.89])  // A4, but not documented

// Pagination
const pageSize = 10  // Why 10?
```

**Fix:** Extract to constants:
```typescript
const OCR_CONFIDENCE_THRESHOLD = 0.8
const PDF_A4_WIDTH = 595.28
const PDF_A4_HEIGHT = 841.89
const DEFAULT_PAGE_SIZE = 10
```

---

### I14: Hardcoded Italian Strings

**Severity:** 🟡 Medium
**Files:** All components

**Issue:** UI text not externalized:
```typescript
<p>Accedi per salvare le tue scansioni</p>
<span>oppure</span>
<button>Continua con Google</button>
```

**Impact:** No i18n support possible without refactoring.

**Fix:** Use translation keys (see Missing Features M11).

---

### I15: Inconsistent Date Formatting

**Severity:** 🟡 Medium
**Files:** Multiple

**Issue:**
```typescript
// Some places
new Date().toISOString()

// Others
new Date().toLocaleDateString('it-IT')

// Others
`${day}/${month}/${year}`
```

**Fix:** Create date utility:
```typescript
export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('it-IT', {
    dateStyle: 'medium'
  }).format(date)
```

---

### I16: Inconsistent Null Handling

**Severity:** 🟡 Medium
**Files:** Throughout

**Issue:**
```typescript
// Sometimes
if (value === null)

// Sometimes
if (!value)  // Catches undefined, '', 0, false too

// Sometimes
if (value == null)  // Loose equality
```

**Fix:** Consistent pattern:
```typescript
// For null/undefined
if (value == null) { ... }

// For falsy check
if (!value) { ... }

// Be explicit about intent
```

---

## Architecture Inconsistencies

### I17: Mixed Async Patterns

**Severity:** 🟡 Medium
**Files:** API routes

**Issue:**
```typescript
// Some use async/await
const result = await prisma.user.findUnique(...)

// Some use .then()
prisma.scan.create(...).then(scan => {...})

// Some mix both
async function handler() {
  fetch(...).then(...)  // Not awaited!
}
```

**Fix:** Standardize on async/await.

---

### I18: Inconsistent Error Handling

**Severity:** 🟠 High
**Files:** API routes

**Issue:**
```typescript
// Some catch and return error
try {
  ...
} catch (error) {
  return NextResponse.json({ error: error.message })
}

// Some don't catch (crashes server)
const data = await riskyOperation()  // No try/catch

// Some catch and rethrow
try {
  ...
} catch (error) {
  console.error(error)
  throw error  // Exposes stack trace
}
```

**Fix:** Consistent error boundary pattern.

---

### I19: File Organization Inconsistency

**Severity:** 🟡 Low
**Structure:**

```
src/
├── lib/           # Some services
│   ├── irpef-rules.ts
│   └── ocr-processor.ts
├── services/      # Other services?? (doesn't exist but referenced)
├── utils/         # Should utils be separate from lib?
```

**Issue:** Unclear distinction between lib, services, utils.

**Fix:** Define and document folder structure convention.

---

### I20: Import Path Inconsistency

**Severity:** 🟡 Low
**Files:** Throughout

**Issue:**
```typescript
// Some use aliases
import { something } from '@/lib/something'

// Some use relative
import { something } from '../../../lib/something'

// Some mix both in same file
import { a } from '@/lib/a'
import { b } from '../../lib/b'
```

**Fix:** Enforce @ alias everywhere via ESLint rule.

---

## Business Logic Inconsistencies

### I21: Tax Year Handling

**Severity:** 🟠 High
**Files:** `src/lib/irpef-rules.ts`, API routes

**Issue:**
```typescript
// Some places use current year
const annoFiscale = new Date().getFullYear()

// Others use env var
const annoFiscale = process.env.DEFAULT_ANNO_FISCALE

// Others hardcoded
const annoFiscale = 2026
```

**Fix:** Single source:
```typescript
export const getCurrentFiscalYear = () =>
  parseInt(process.env.DEFAULT_ANNO_FISCALE || new Date().getFullYear().toString())
```

---

### I22: Detrazione Limits Mismatch

**Severity:** 🟠 High
**File:** `src/lib/irpef-rules.ts`

**Issue:** Some limits may not match 2026 IRPEF rules.

**Examples to verify:**
- Spese sanitarie franchigia: €129.11
- Limite ecobonus: 50%/65%/90% depending on type
- Limite ristrutturazione: €96,000

**Action:** Legal/tax review required.

---

### I23: Confidence Threshold Usage

**Severity:** 🟡 Medium
**Files:** `src/lib/ocr-processor.ts`, `src/lib/llm-fallback.ts`

**Issue:** Threshold defined in multiple places:
```typescript
// .env
LLM_CONFIDENCE_THRESHOLD=0.8

// ocr-processor.ts
const MIN_CONFIDENCE = 0.7  // Different!

// llm-fallback.ts
if (confidence < 0.8)  // Hardcoded
```

**Fix:** Single env var, used everywhere.

---

## Data Validation Inconsistencies

### I24: Email Validation Varies

**Severity:** 🟡 Medium
**Files:** Multiple

**Issue:**
```typescript
// Auth page - HTML5 validation only
<input type="email" required />

// API - regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Zod schema
z.string().email()  // Different rules
```

**Fix:** Use Zod email() everywhere.

---

### I25: Amount Validation

**Severity:** 🟡 Medium
**Files:** OCR processor, API routes

**Issue:**
```typescript
// Sometimes parsed as float
const amount = parseFloat(amountString)

// Sometimes as integer cents
const amountCents = Math.round(amount * 100)

// No validation for reasonable ranges
// €0.01 to €1,000,000 would be sensible
```

**Fix:** Validate amount ranges.

---

## Documentation Inconsistencies

### I26: Mixed Comment Languages

**Severity:** 🟡 Low
**Files:** Throughout

**Issue:**
```typescript
// English comment
const amount = 100

// Commento in italiano
const importo = 100

// Sometimes mixed in same file
```

**Fix:** Standardize on one language (English recommended for code).

---

### I27: Incomplete JSDoc

**Severity:** 🟡 Low
**Files:** lib/*.ts

**Issue:**
```typescript
// Some functions documented
/**
 * Calcola le detrazioni fiscali
 * @param importo - L'importo della spesa
 * @returns La detrazione calcolata
 */
function calcola(importo: number) { ... }

// Others not
function otherFunction(x: number) { ... }  // No docs
```

**Fix:** Document all public functions.

---

### I28: TODO Comments Untracked

**Severity:** 🟡 Low
**Files:** Multiple

**Count:** ~12 TODO comments

**Examples:**
```typescript
// TODO: implement retry logic
// TODO: add caching
// TODO: handle edge case
```

**Fix:** Move to issue tracker, remove from code.

---

## Configuration Inconsistencies

### I29: Environment Variable Naming

**Severity:** 🟡 Low
**File:** `.env.example`

**Issue:**
```env
# Some use NEXT_PUBLIC_ prefix
NEXT_PUBLIC_SUPABASE_URL=...

# Some don't (but used client-side?)
STRIPE_PUBLIC_KEY=...  # Should be NEXT_PUBLIC_STRIPE_PUBLIC_KEY

# Inconsistent casing
AZURE_API_BASE=...  # vs AZURE_OPENAI_API_KEY
```

**Fix:** Review and standardize.

---

### I30: Package.json Scripts

**Severity:** 🟡 Low
**File:** `package.json`

**Issue:** Missing useful scripts:
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
    // Missing: test, format, db:migrate, db:studio
  }
}
```

**Fix:** Add:
```json
{
  "test": "jest",
  "format": "prettier --write .",
  "db:migrate": "prisma migrate dev",
  "db:studio": "prisma studio",
  "db:generate": "prisma generate"
}
```

---

## Summary by Severity

| Severity | Count | Action |
|----------|-------|--------|
| 🔴 Critical | 0 | (Moved to CRITICAL_ISSUES.md) |
| 🟠 High | 8 | Fix before launch |
| 🟡 Medium | 17 | Fix in Sprint 1-2 |
| 🟢 Low | 5 | Ongoing improvement |

---

## Quick Wins (< 1 hour each)

1. I1: Remove duplicate Warning type
2. I7: Standardize button radius in Tailwind config
3. I20: ESLint rule for @ imports
4. I26: Pick comment language
5. I29: Rename STRIPE_PUBLIC_KEY to NEXT_PUBLIC_

---

## Refactoring Candidates

These require more substantial refactoring:

1. **API Response Standardization** (I5, I6) - 4-6 hours
2. **Error Handling Overhaul** (I18) - 6-8 hours
3. **Type Safety Improvements** (I2, I3, I4) - 4-6 hours
4. **Date/Number Formatting Utils** (I15, I25) - 2-3 hours
