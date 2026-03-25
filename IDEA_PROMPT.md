# DEDOTTO.ai - Complete Idea Description

> **Use this prompt to explain the idea to investors, collaborators, or LLMs for feedback**

---

## THE PROBLEM

### The Pain Point
Every year, 20+ million Italians must file their **730 tax declaration**. Most people **lose money** because they:

1. **Don't know** which expenses are deductible (spese sanitarie, istruzione, ristrutturazione, etc.)
2. **Forget** to collect receipts throughout the year
3. **Can't calculate** the correct deduction percentages (19%, 50%, 65% - it varies)
4. **Don't understand** limits and thresholds (€129.11 franchigia, €96,000 cap, etc.)
5. **Miss deadlines** and lose deductions entirely

### Current Solutions (All Have Problems)

| Solution | Problem |
|----------|---------|
| **CAF/Patronati** | Long queues, limited hours, bureaucratic |
| **Commercialista** | Expensive (€100-300), overkill for simple 730 |
| **730 Precompilato** | Doesn't catch deductions from paper receipts |
| **DIY** | Confusing, error-prone, time-consuming |
| **Competitor apps** | Manual data entry, no OCR, poor UX |

### The Gap
No solution exists that:
- Automatically reads receipts (OCR)
- Identifies deductible expenses
- Calculates exact savings
- Warns about potential issues
- Generates a clear report

---

## THE SOLUTION: DEDOTTO.ai

### One-Line Pitch
> **"Scan your receipt, see your tax savings instantly."**

### How It Works

```
1. SCAN    → User photographs receipt with phone
2. OCR     → AI extracts merchant, amount, date, category
3. MATCH   → System identifies applicable tax deduction
4. CALCULATE → Applies correct percentage and limits
5. WARN    → Devils Advocate flags potential issues
6. REPORT  → Generates PDF summary for 730 filing
```

### Key Features

| Feature | Description | Status |
|---------|-------------|--------|
| **Smart OCR** | Tesseract.js extracts text from photos | Built |
| **LLM Fallback** | Azure OpenAI for difficult receipts | Built |
| **IRPEF Rules Engine** | 2025/2026 tax rules coded | Built |
| **Devils Advocate** | Warns about risks, limits, duplicates | Built |
| **PDF Report** | Professional summary for commercialista/CAF | Built |
| **Email Reminders** | Notifications before 730 deadline | Built |

### What Makes It Different

1. **OCR-first**: No manual data entry - just snap a photo
2. **Instant feedback**: See deduction amount in seconds
3. **Risk warnings**: Devils Advocate catches problems before AdE does
4. **Privacy-focused**: Data stays in EU (Supabase Frankfurt)
5. **No account required**: Scan works without login

---

## TARGET MARKET

### Primary: "The Lazy Optimizer"

**Demographics:**
- Age: 25-45 years old
- Location: Italy (Milan, Rome, Turin, Bologna)
- Income: €25,000-60,000/year
- Tech comfort: High (uses apps daily)

**Psychographics:**
- Wants to save money but hates paperwork
- Knows deductions exist but doesn't understand them
- Too busy/lazy to go to CAF
- Trusts technology over bureaucracy

**Behavior:**
- Files 730 in last week before deadline
- Has shoebox of receipts they never organized
- Would pay small amount to avoid hours of work

### Secondary: Commercialisti/CAF (B2B)

**Profile:**
- Small accounting firms (1-5 people)
- Process 100-500 730s per season
- Currently: manual data entry from client receipts
- Pain: Repetitive work, low margins

**Value proposition:**
- Tool that pre-processes client receipts
- Saves 15-30 minutes per client
- Worth €50-200/month during tax season

---

## BUSINESS MODEL

### Current Model (Consumer)

| Tier | Price | What You Get |
|------|-------|--------------|
| **Free** | €0 | Unlimited scans, see results on screen |
| **PDF Report** | €4.99 | Downloadable PDF with full details |

### Proposed Model (B2B + Subscription)

| Tier | Price | Target |
|------|-------|--------|
| **Consumer Free** | €0 | Basic scan, no save |
| **Consumer Pro** | €19.99/year | Unlimited scans + PDF + history |
| **Professional** | €49/month | 50 scans/month, client management |
| **Studio** | €99/month | Unlimited, API access, white-label |

### Revenue Projections (Honest)

**Conservative (Year 1):**
- 5,000 free users
- 500 paid consumers × €19.99 = €10,000
- 20 professionals × €49 × 4 months = €3,920
- **Total: ~€14,000**

**Optimistic (Year 1):**
- 50,000 free users
- 5,000 paid consumers × €19.99 = €100,000
- 100 professionals × €49 × 6 months = €29,400
- **Total: ~€130,000**

---

## COMPETITIVE LANDSCAPE

### Direct Competitors

| Competitor | Model | Weakness |
|------------|-------|----------|
| **Taxfix Italia** | Full 730 filing | Complex, expensive |
| **Fiscozen** | Subscription accountant | €300+/year, overkill |
| **CAF Online** | Digital CAF booking | Still requires appointment |
| **730 Precompilato** | Government portal | Doesn't read receipts |

### Indirect Competitors

- Spreadsheets (manual tracking)
- Shoebox of receipts (no tracking)
- Asking family/friends for help

### DEDOTTO.ai Positioning

```
                    SIMPLE
                       ↑
                  DEDOTTO.ai
                       |
    CHEAP ←———————————+———————————→ EXPENSIVE
                       |
              Commercialista
                       ↓
                    COMPLEX
```

**Our position:** Simple + Cheap quadrant (underserved)

---

## TECHNICAL ARCHITECTURE

### Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Frontend | Next.js 14 | Fast, SEO, React ecosystem |
| Styling | Tailwind CSS | Rapid UI development |
| Database | PostgreSQL (Supabase) | Reliable, EU hosting |
| ORM | Prisma | Type-safe, migrations |
| Auth | Supabase Auth | Magic link + OAuth |
| Storage | Supabase Storage | Receipt images |
| OCR | Tesseract.js | Free, runs in browser |
| LLM | Azure OpenAI | Fallback for hard cases |
| Payments | Stripe | Industry standard |
| Email | SendGrid | Transactional emails |
| Hosting | Vercel | Easy deploy, edge functions |

### Data Flow

```
[Phone Camera]
     ↓
[Upload to Supabase Storage]
     ↓
[Tesseract OCR - Browser] ──→ confidence > 80%? ──→ [IRPEF Rules Engine]
     ↓ (if low confidence)                                    ↓
[Azure OpenAI Fallback]                              [Devils Advocate]
     ↓                                                        ↓
[Extracted Data]                                      [Warnings]
     ↓                                                        ↓
[Save to PostgreSQL] ←────────────────────────────────────────┘
     ↓
[Generate PDF Report]
     ↓
[Email to User]
```

---

## CURRENT STATE

### What's Built (70%)
- Landing page
- Authentication (magic link + Google/Apple)
- Dashboard with upload
- OCR processing pipeline
- LLM fallback system
- IRPEF rules engine (all 2025/2026 rules)
- Devils Advocate warnings
- PDF generation
- Email system (welcome, payment, reminders)
- Legal pages (privacy, terms)

### What's Broken (Critical Bugs)
1. Stripe API version invalid
2. Payment form violates PCI-DSS
3. Payment status enum mismatch
4. Webhook security hole
5. Credentials exposed in .env.example

### What's Missing
- Error boundaries
- Rate limiting
- Tests (0% coverage)
- Mobile menu
- User profile page
- Scan history

---

## RISKS & MITIGATIONS

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| OCR accuracy too low | High | LLM fallback, manual entry option |
| Users prefer CAF | High | Focus on B2B first |
| Legal liability for tax advice | Medium | Disclaimer: "non sostituisce commercialista" |
| GDPR compliance | Medium | EU hosting, data deletion, clear consent |
| Stripe/payment issues | High | Fix bugs before launch |
| Low conversion rate | High | Improve free tier value, add subscription |

---

## HONEST ASSESSMENT

### Strengths
- Real problem that affects millions
- Technical solution is feasible and partially built
- Differentiated by OCR + warnings
- Low operational costs (serverless)

### Weaknesses
- Weak moat (easy to copy)
- Seasonal business (4 months/year)
- Consumer acquisition is expensive
- €4.99 one-time = low LTV

### Opportunities
- B2B pivot to commercialisti
- Partnership with CAF networks
- Expand to other EU countries (similar tax systems)
- Add year-round expense tracking

### Threats
- Agenzia Entrate improves precompilato
- Big player enters market (Intuit, etc.)
- Regulation on AI tax advice
- Economic downturn reduces spending on apps

---

## QUESTIONS FOR FEEDBACK

1. Is the problem real enough that people will pay to solve it?
2. Is B2B (commercialisti) a better first market than consumers?
3. What would make the moat stronger?
4. Is €4.99 one-time or €19.99/year subscription better?
5. Should we niche down to only spese sanitarie first?
6. What's missing from this analysis?

---

*Document version: 1.0*
*Last updated: 2026-01-26*
*Analysis approach: Honest - neither negative nor optimistic, but realistic about market potential*
