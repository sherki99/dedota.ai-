# DEDOTTO.ai - Critical Issues Analysis

> **Priority:** IMMEDIATE ACTION REQUIRED
> **Total Critical Issues:** 7
> **Last Updated:** 2026-01-23

---

## 1. Invalid Stripe API Version

**Severity:** 🔴 CRITICAL - Will break all payments
**File:** `src/lib/stripe.ts:8`
**Status:** Production blocker

### Issue
```typescript
apiVersion: '2025-12-15.clover'
```

The Stripe API version `2025-12-15.clover` does not exist. Valid Stripe API versions follow the format `YYYY-MM-DD` without suffixes.

### Impact
- All Stripe API calls will fail with `Invalid API Version` error
- Payment processing completely broken
- Users cannot complete purchases

### Fix
```typescript
// Use a valid Stripe API version
apiVersion: '2024-12-18.acacia'  // or latest stable version
```

### Verification
Check valid versions at: https://stripe.com/docs/api/versioning

---

## 2. Payment Webhook Security Vulnerability

**Severity:** 🔴 CRITICAL - Security breach risk
**File:** `src/app/api/payment/webhook/route.ts:115-125`
**Status:** Requires immediate fix

### Issue
The GET handler exposes payment metadata without authentication:
```typescript
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const sessionId = searchParams.get('session_id')
  // ... returns session data without auth
}
```

### Impact
- Anyone can query payment session status
- Exposes customer payment information
- PCI-DSS compliance violation

### Fix
Either:
1. Remove the GET handler entirely (recommended)
2. Add authentication check:
```typescript
export async function GET(request: NextRequest) {
  // Require valid session or API key
  const authHeader = request.headers.get('authorization')
  if (!validateAuth(authHeader)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // ... rest of handler
}
```

---

## 3. PCI-DSS Violation in Payment Form

**Severity:** 🔴 CRITICAL - Legal/compliance risk
**File:** `src/app/payment/page.tsx:45-55`
**Status:** Requires architectural change

### Issue
Raw card data is handled in the frontend:
```typescript
const [cardNumber, setCardNumber] = useState('')
const [expiry, setExpiry] = useState('')
const [cvc, setCvc] = useState('')
```

### Impact
- PCI-DSS non-compliance
- Card data passes through your servers
- Potential legal liability
- Card networks may revoke merchant account

### Fix
Use Stripe Elements (already imported but not properly used):
```typescript
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'

// Replace manual inputs with:
<CardElement options={{
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
    },
  },
}}/>
```

### Note
The app already has `@stripe/react-stripe-js` in dependencies. The payment form needs to be refactored to use CardElement or PaymentElement instead of raw inputs.

---

## 4. Exposed Credentials in Repository

**Severity:** 🔴 CRITICAL - Security breach
**File:** `.env.local` (if committed) and `.env.example:60-62`
**Status:** Requires credential rotation

### Issue
Real test API keys are visible in `.env.example`:
```env
STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY_HERE
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY_HERE
STRIPE_PRICE_ID=price_YOUR_PRICE_ID_HERE
```

### Impact
- Test keys exposed to anyone who clones the repo
- Attackers could create test charges
- Violates Stripe's security guidelines

### Fix
1. Regenerate all Stripe keys immediately
2. Replace with placeholder values:
```env
STRIPE_PUBLIC_KEY=pk_test_your-publishable-key-here
STRIPE_SECRET_KEY=sk_test_your-secret-key-here
STRIPE_PRICE_ID=price_your-price-id-here
```

---

## 5. Payment Status Enum Mismatch

**Severity:** 🔴 CRITICAL - Data integrity issue
**Files:**
- `prisma/schema.prisma:54` - Defines enum
- `src/app/api/payment/complete/route.ts:48` - Uses wrong value
- `src/app/api/payment/webhook/route.ts:85` - Uses wrong value

### Issue
Schema defines:
```prisma
enum PaymentStatus {
  pending
  completed  // <-- Schema value
  failed
  refunded
}
```

But code uses:
```typescript
status: 'paid'  // <-- Wrong! Should be 'completed'
```

### Impact
- Database constraint violation
- Payments marked but status doesn't save
- User sees payment succeeded but record shows pending

### Fix
Update all occurrences:
```typescript
// In complete/route.ts and webhook/route.ts
status: 'completed'  // Match the Prisma enum
```

---

## 6. Cron Endpoints Without Authentication

**Severity:** 🟠 HIGH (can be CRITICAL in production)
**Files:**
- `src/app/api/cron/reminder-730/route.ts:12-18`
- `src/app/api/cron/reminder-ristrutturazione/route.ts:12-18`

### Issue
Authentication is optional when `CRON_SECRET` not set:
```typescript
const cronSecret = process.env.CRON_SECRET
const authHeader = request.headers.get('authorization')

if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
  // Only checks if cronSecret exists
}
```

### Impact
- Without CRON_SECRET, anyone can trigger reminder emails
- Could be used for spam/abuse
- Email quota exhaustion

### Fix
Make authentication mandatory:
```typescript
const cronSecret = process.env.CRON_SECRET
if (!cronSecret) {
  console.error('CRON_SECRET not configured')
  return NextResponse.json({ error: 'Server misconfiguration' }, { status: 500 })
}

const authHeader = request.headers.get('authorization')
if (authHeader !== `Bearer ${cronSecret}`) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

---

## 7. Non-Atomic Payment Completion

**Severity:** 🟠 HIGH - Data consistency risk
**File:** `src/app/api/payment/complete/route.ts:35-60`

### Issue
Payment completion performs multiple database operations without a transaction:
```typescript
// Step 1: Update scan payment status
await prisma.scan.update({ ... })

// Step 2: Update user premium status
await prisma.user.update({ ... })

// If step 2 fails, step 1 is already committed!
```

### Impact
- Partial updates on failure
- User pays but doesn't get premium
- Or premium granted but scan not marked
- Manual intervention required

### Fix
Use Prisma transaction:
```typescript
await prisma.$transaction(async (tx) => {
  await tx.scan.update({
    where: { id: scanId },
    data: { paymentStatus: 'completed', paidAt: new Date() }
  })

  await tx.user.update({
    where: { id: userId },
    data: { isPremium: true, premiumSince: new Date() }
  })
})
```

---

## Action Plan

| Priority | Issue | Owner | ETA |
|----------|-------|-------|-----|
| P0 | Stripe API Version | Backend | Today |
| P0 | Payment Webhook Security | Backend | Today |
| P0 | PCI-DSS Payment Form | Frontend | Today |
| P0 | Credential Rotation | DevOps | Today |
| P0 | Payment Status Enum | Backend | Today |
| P1 | Cron Authentication | Backend | This Week |
| P1 | Transaction Atomicity | Backend | This Week |

---

## Verification Checklist

After fixes:
- [ ] Stripe test payments complete successfully
- [ ] Webhook returns 401 without auth
- [ ] Payment form uses Stripe Elements only
- [ ] Old credentials revoked, new ones working
- [ ] Payment records show 'completed' status
- [ ] Cron endpoints require auth in production
- [ ] Failed transactions roll back completely
