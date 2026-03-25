# DEDOTTO.ai - System Architecture

> **Version:** 1.0.0
> **Last Updated:** January 2026
> **Target:** Italians 25-45 years, tech-savvy but tax-lazy (Milanese attitude)

---

## 1. Executive Summary

**DEDOTTO.ai** is a mobile-first web application that helps Italian taxpayers recover IRPEF deductions by scanning receipts/invoices with OCR, matching them to fiscal rules, generating a "Pratica Pronta" PDF, and sending email reminders.

### Core Value Proposition
- Scan receipts with smartphone camera
- AI-powered OCR + rule-based deduction matching
- Generate PDF ready for CAF/commercialista
- Email reminders for 730 deadlines and renovation installments

---

## 2. Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 14.2.x | React framework with App Router |
| React | 18.3.x | UI components |
| TypeScript | 5.4.x | Type safety |
| Tailwind CSS | 3.4.x | Styling |
| Lucide React | 0.562.x | Icons |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js API Routes | 14.2.x | Serverless API endpoints |
| Prisma | 7.3.x | ORM for PostgreSQL |
| Zod | 3.22.x | Request validation |

### AI/ML Services
| Technology | Version | Purpose |
|------------|---------|---------|
| Tesseract.js | 5.1.x | Client-side OCR |
| OpenAI (Azure) | 4.67.x | LLM fallback for OCR/matching |

### Database & Storage
| Technology | Purpose |
|------------|---------|
| Supabase PostgreSQL | Primary database |
| Supabase Storage | PDF file storage |
| Supabase Auth | Authentication (Magic Link, OAuth) |

### Payments
| Technology | Version | Purpose |
|------------|---------|---------|
| Stripe | 20.2.x | Payment processing |
| Stripe Checkout | - | Hosted payment page |
| Stripe Webhooks | - | Payment confirmation |

### Email
| Technology | Version | Purpose |
|------------|---------|---------|
| SendGrid | 8.1.x | Transactional emails |

### Infrastructure
| Service | Purpose |
|---------|---------|
| Vercel | Hosting, Edge functions, Cron jobs |
| Supabase | BaaS (Auth, DB, Storage) |

---

## 3. Project Structure

```
DEDOTTO.ai/
├── prisma/
│   └── schema.prisma          # Database schema
├── public/
│   └── manifest.json          # PWA manifest
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/               # API Routes
│   │   │   ├── analyze/       # Single receipt analysis
│   │   │   ├── analyze-batch/ # Multiple receipts
│   │   │   ├── auth/sync/     # Auth synchronization
│   │   │   ├── cron/          # Scheduled jobs
│   │   │   │   ├── reminder-730/
│   │   │   │   └── reminder-ristrutturazione/
│   │   │   ├── payment/       # Stripe integration
│   │   │   │   ├── create-session/
│   │   │   │   └── webhook/
│   │   │   ├── scan/[id]/pdf/ # PDF download
│   │   │   ├── unsubscribe/   # Email preferences
│   │   │   └── user/scans/    # User scan history
│   │   ├── auth/              # Auth pages
│   │   │   ├── callback/      # OAuth callback
│   │   │   └── page.tsx       # Login page
│   │   ├── dashboard/         # Main upload/results page
│   │   ├── payment/           # Payment flow pages
│   │   │   ├── success/
│   │   │   └── cancel/
│   │   ├── unsubscribe/       # Email opt-out
│   │   ├── chi-siamo/         # About page
│   │   ├── legal/             # Privacy/Terms
│   │   ├── pricing/           # Pricing page
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── AuthProvider.tsx   # Auth context
│   │   └── WarningsPanel.tsx  # Devils Advocate UI
│   ├── lib/                   # Core services
│   │   ├── auth.ts            # Server auth helpers
│   │   ├── auth-client.ts     # Client auth helpers
│   │   ├── db.ts              # Prisma CRUD operations
│   │   ├── devils-advocate.ts # Risk analysis
│   │   ├── disclaimers.ts     # Legal texts
│   │   ├── email.ts           # SendGrid service
│   │   ├── llm-service.ts     # Azure OpenAI fallback
│   │   ├── matcher-service.ts # IRPEF rules engine
│   │   ├── ocr-service.ts     # Tesseract.js wrapper
│   │   ├── pdf-service.ts     # PDF-lib generator
│   │   ├── prisma.ts          # Prisma client
│   │   ├── storage.ts         # Supabase storage
│   │   ├── stripe.ts          # Stripe client
│   │   ├── supabase.ts        # Supabase client
│   │   └── supabase-server.ts # Server Supabase
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   └── middleware.ts          # Auth middleware
├── vercel.json                # Vercel cron config
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 4. Database Schema

```prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  supabaseId    String   @unique
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  gdprConsent   Boolean  @default(false)
  reminderOptIn Boolean  @default(true)
  scans         Scan[]
}

model Scan {
  id                 String    @id @default(cuid())
  userId             String
  user               User      @relation(...)
  createdAt          DateTime  @default(now())
  detrazioni         Json      // Array<Detrazione>
  totaleRecuperabile Float
  pdfUrl             String?   // Supabase Storage URL
  paymentStatus      String    @default("pending") // pending|paid|failed
  payment            Payment?
}

model Payment {
  id              String    @id @default(cuid())
  scanId          String    @unique
  scan            Scan      @relation(...)
  stripeSessionId String    @unique
  amount          Float
  status          String    @default("pending") // pending|completed|failed
  createdAt       DateTime  @default(now())
  completedAt     DateTime?
}
```

---

## 5. Core Services

### 5.1 OCR Service (`ocr-service.ts`)

**Purpose:** Extract text and data from receipt images

**Flow:**
1. Receive base64 image
2. Preprocess with Sharp (resize, enhance contrast)
3. Run Tesseract.js OCR (Italian language)
4. Parse extracted text with regex patterns
5. Return `OCRResult` with confidence score

**Output:**
```typescript
interface OCRResult {
  success: boolean;
  tipoSpesa: TipoSpesa;  // 18 categories
  importo: number | null;
  data: string | null;
  testoEstratto: string;
  confidence: number;    // 0-1
  source?: 'tesseract' | 'llm_fallback';
}
```

### 5.2 LLM Service (`llm-service.ts`)

**Purpose:** Fallback when OCR confidence < 80%

**Features:**
- Azure OpenAI GPT-4o-mini integration
- Text anonymization before sending to LLM
- OCR fallback: re-extract importo/tipo from raw text
- Matcher fallback: classify unknown categories

**Trigger Conditions:**
- OCR confidence < 0.8
- No importo extracted
- Category = "altro"

### 5.3 Matcher Service (`matcher-service.ts`)

**Purpose:** Apply IRPEF 2025/2026 fiscal rules

**Categories Supported (18):**
| Category | Aliquota | Limite | Rigo 730 |
|----------|----------|--------|----------|
| medicine | 19% | franchigia €129,11 | E1-E5 |
| medico | 19% | franchigia €129,11 | E1-E5 |
| veterinario | 19% | €550 | E8 cod.29 |
| palestra | 19% | €210/figlio | E8 cod.16 |
| asilo | 19% | max €632 | E8 cod.33 |
| istruzione | 19% | €800 | E8 cod.12/13 |
| bonifico | 50% | €96.000 (10 rate) | E41-E43 |
| bonifico_altro | 36% | €48.000 (10 rate) | E41-E43 |
| mobili | 50% | €5.000 (10 rate) | E57 |
| mutuo | 19% | max €760 | E7 |
| affitto | fisso | €150-€300 | E71 |
| trasporti | 19% | €250 | E8 cod.40 |
| donazioni | 26% | €30.000 | E8 cod.61 |
| funebre | 19% | €1.550 | E8 cod.14 |
| assicurazione | 19% | €530 | E8 cod.36 |
| badante | deduzione | €1.549,37 | E23 |
| previdenza | deduzione | €5.164,57 | E27-E30 |
| altro | - | - | Verificare |

**Output:**
```typescript
interface Detrazione {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  aliquotaApplicata: number;
  franchigiaApplicata: number;
  limiteApplicato?: number;
  motivo: string;
  flagVerifica: boolean;
  motivoFlag?: string;
  note: string;
}
```

### 5.4 Devils Advocate (`devils-advocate.ts`)

**Purpose:** Risk analysis and user warnings

**Checks Performed:**
| Check | Severity | Trigger |
|-------|----------|---------|
| `soglia_reddito` | warning/error | Detrazioni that require income < €95k |
| `capienza` | warning | Total detrazioni > estimated IRPEF |
| `duplicato` | warning | Same category + similar amount (±10%) |
| `importo_anomalo` | warning | Medicine > €5k or single expense > €10k |
| `documenti_mancanti` | error | Ristrutturazione without "bonifico parlante" |
| `verifica_caf` | warning/error | >3 warnings or total > €2k |

### 5.5 PDF Service (`pdf-service.ts`)

**Purpose:** Generate "Pratica Pronta" PDF

**Sections:**
1. Header with DEDOTTO.ai branding
2. User info (optional)
3. Detrazioni table with totals
4. 730 instructions per category
5. **Avvertenze** section (Devils Advocate warnings)
6. Legal disclaimer
7. Footer with generation date

**Output:** Base64-encoded PDF

### 5.6 Email Service (`email.ts`)

**Purpose:** Transactional emails via SendGrid

**Templates:**
| Email | Trigger | Content |
|-------|---------|---------|
| Welcome + PDF | Post-payment | Riepilogo + PDF attachment |
| Payment Confirmation | Post-payment | Receipt details |
| Reminder 730 | Cron (April-June) | Detrazioni recap + deadline |
| Reminder Ristrutturazione | Cron (January) | Annual installment reminder |

**Features:**
- Unsubscribe link in all emails
- Respects `reminderOptIn` preference
- HTML responsive templates

---

## 6. API Endpoints

### 6.1 Analysis

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/analyze` | Single image analysis |
| POST | `/api/analyze-batch` | Multiple images (up to 20) |
| GET | `/api/analyze` | Health check |

**Request (analyze-batch):**
```json
{
  "images": ["base64...", "base64..."],
  "annoFiscale": 2026
}
```

**Response:**
```json
{
  "success": true,
  "detrazioni": [...],
  "totaleRecuperabile": 150.50,
  "warnings": [...],
  "pdfBase64": "...",
  "scanId": "clx...",
  "processingTime": 2500
}
```

### 6.2 Payments

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/payment/create-session` | Create Stripe Checkout |
| POST | `/api/payment/webhook` | Stripe webhook handler |
| GET | `/api/payment/webhook?session_id=` | Verify payment status |

### 6.3 User

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/user/scans` | Get user's scan history |
| GET | `/api/scan/[id]/pdf` | Download PDF for scan |

### 6.4 Auth

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/auth/sync` | Sync Supabase user to Prisma |
| GET | `/auth/callback` | OAuth callback handler |

### 6.5 Email Preferences

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/unsubscribe` | Update email preferences |
| GET | `/api/unsubscribe?token=` | Get current preferences |

### 6.6 Cron Jobs

| Schedule | Endpoint | Purpose |
|----------|----------|---------|
| `0 9 * 4-6 *` | `/api/cron/reminder-730` | 730 reminders (April-June, 9am) |
| `0 9 15 1 *` | `/api/cron/reminder-ristrutturazione` | Annual renovation reminder (Jan 15) |

---

## 7. User Flows

### 7.1 Guest Flow (No Account)

```
Landing Page → Dashboard → Upload Images → Analyze
     ↓
Results (preview) → Pay €19 via Stripe Checkout
     ↓
Success Page → Download PDF (one-time)
```

### 7.2 Authenticated Flow

```
Landing Page → Login (Magic Link / Google / Apple)
     ↓
Dashboard → Upload Images → Analyze
     ↓
Results + Warnings → Pay €19
     ↓
PDF saved to account + Email with attachment
     ↓
Future: Access history, receive reminders
```

### 7.3 Payment Flow

```
User clicks "Sblocca PDF"
     ↓
POST /api/payment/create-session
     ↓
Redirect to Stripe Checkout
     ↓
User pays €19
     ↓
Stripe Webhook → POST /api/payment/webhook
     ↓
Update DB: Payment = completed, Scan = paid
     ↓
Send emails: Welcome + PDF, Payment confirmation
     ↓
User redirects to /payment/success
```

---

## 8. Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
DIRECT_URL=

# Stripe
STRIPE_PUBLIC_KEY=
STRIPE_SECRET_KEY=
STRIPE_PRICE_ID=
STRIPE_WEBHOOK_SECRET=

# Azure OpenAI (optional)
LLM_ENABLED=false
AZURE_OPENAI_API_KEY=
AZURE_API_BASE=
AZURE_OPENAI_API_VERSION=
AZURE_OPENAI_DEPLOYMENT_CHAT=

# SendGrid (optional)
SENDGRID_API_KEY=
EMAIL_FROM=noreply@dedotto.ai

# Cron
CRON_SECRET=

# App
NEXT_PUBLIC_APP_URL=https://dedotto.ai
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

---

## 9. Security Considerations

### Implemented
- [x] GDPR compliance (consent tracking, data deletion)
- [x] Supabase Auth with RLS
- [x] Stripe secure checkout (no card data on our servers)
- [x] Text anonymization before LLM calls
- [x] Webhook signature verification
- [x] Cron job authentication with secret
- [x] Unsubscribe mechanism for emails

### Recommendations
- [ ] Rate limiting on API endpoints
- [ ] CAPTCHA on auth forms
- [ ] Audit logging for sensitive operations
- [ ] Penetration testing before launch

---

## 10. Current Status: IMPLEMENTED

### Core Features
- [x] OCR with Tesseract.js
- [x] LLM fallback (Azure OpenAI)
- [x] 18 deduction categories with IRPEF 2026 rules
- [x] Devils Advocate warning system
- [x] PDF generation with pdf-lib
- [x] Stripe payment integration
- [x] SendGrid email integration
- [x] User authentication (Magic Link, Google, Apple)
- [x] Database with Prisma + Supabase
- [x] Cron jobs for reminders
- [x] Unsubscribe page

### Pages
- [x] Landing page (`/`)
- [x] Dashboard/Upload (`/dashboard`)
- [x] Auth page (`/auth`)
- [x] Payment flow (`/payment/*`)
- [x] Legal page (`/legal`)
- [x] Chi siamo (`/chi-siamo`)
- [x] Pricing (`/pricing`)
- [x] Unsubscribe (`/unsubscribe`)
- [x] Offline page (`/offline`)

---

## 11. TODO: NOT YET IMPLEMENTED

### High Priority
- [ ] **PWA full support** - Service worker, offline mode, install prompt
- [ ] **Rate limiting** - Prevent API abuse
- [ ] **Analytics** - Vercel Analytics or Plausible
- [ ] **Error tracking** - Sentry integration
- [ ] **User profile page** - View/edit preferences, GDPR data export
- [ ] **Scan history page** - View past scans and download PDFs

### Medium Priority
- [ ] **Multiple PDFs per user** - Allow multiple "pratiche"
- [ ] **PDF preview** - Show preview before payment
- [ ] **Receipt image storage** - Optional, for user reference
- [ ] **Multi-language** - English support
- [ ] **Accessibility** - WCAG 2.1 AA compliance
- [ ] **Dark mode** - Theme toggle

### Low Priority / Future
- [ ] **Family accounts** - Multiple taxpayers per account
- [ ] **CAF integration** - Direct submission to CAF partners
- [ ] **Bank integration** - Auto-import transactions (PSD2)
- [ ] **Chatbot assistant** - AI-powered tax Q&A
- [ ] **Annual subscription** - Instead of per-pratica payment
- [ ] **Referral program** - Invite friends discount

### Infrastructure
- [ ] **CI/CD pipeline** - GitHub Actions for testing
- [ ] **Staging environment** - Pre-production testing
- [ ] **Database backups** - Automated backup strategy
- [ ] **CDN for assets** - Image optimization
- [ ] **Load testing** - Ensure scalability

### Legal/Compliance
- [ ] **Cookie banner** - GDPR cookie consent
- [ ] **Terms update notification** - Email users on TOS changes
- [ ] **Data retention policy** - Auto-delete old data
- [ ] **Right to be forgotten** - User data deletion flow

---

## 12. Known Issues / Technical Debt

1. **OCR accuracy on handwritten receipts** - Poor performance, needs training data
2. **PDF size** - Can be large with many detrazioni, needs optimization
3. **Mobile camera quality** - Some phones produce blurry images
4. **Supabase connection pooling** - Occasional timeout on cold starts
5. **Email deliverability** - SendGrid domain verification needed for production

---

## 13. Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| OCR processing | < 3s | ~2-4s |
| API response (analyze-batch) | < 5s | ~3-6s |
| PDF generation | < 1s | ~0.5s |
| Time to First Byte (TTFB) | < 200ms | ~150ms |
| Lighthouse Performance | > 90 | TBD |

---

## 14. Contacts & Resources

- **Repository:** (private)
- **Production URL:** https://dedotto.ai
- **Supabase Dashboard:** https://supabase.com/dashboard
- **Stripe Dashboard:** https://dashboard.stripe.com
- **SendGrid Dashboard:** https://app.sendgrid.com
- **Vercel Dashboard:** https://vercel.com

---

## 15. Glossary

| Term | Definition |
|------|------------|
| **Detrazione** | Tax deduction (reduces tax owed) |
| **Deduzione** | Tax deduction (reduces taxable income) |
| **IRPEF** | Italian income tax |
| **730** | Italian tax return form for employees |
| **CAF** | Centro Assistenza Fiscale (tax assistance center) |
| **Bonifico parlante** | "Speaking" bank transfer with specific tax reference |
| **Pratica Pronta** | "Ready practice" - our PDF output |
| **Devils Advocate** | Our risk/warning analysis system |

---

*Document generated for LLM analysis. Use this to understand system state and identify missing features.*
