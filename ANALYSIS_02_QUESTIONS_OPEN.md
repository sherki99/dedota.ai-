# DEDOTTO.ai - Open Questions & Architecture Decisions

> **Status:** Pending Decisions
> **Total Questions:** 15
> **Last Updated:** 2026-01-23

> **Note on Analysis Approach:** This document is *honest* about market potential - not negative, not overly optimistic, but realistic. The goal is to objectively assess whether each feature/decision has genuine market opportunity or not. Honest evaluation now prevents wasted resources later.

These questions require product/business decisions before implementation can proceed.

---

## OCR & Document Processing

### Q1: OCR Accuracy for Handwritten Receipts

**Context:** Tesseract.js struggles with handwritten Italian receipts (farmacia, ristoranti).

**Options:**
1. Accept lower accuracy (~60-70%) for handwritten content
2. Train custom Tesseract model on Italian handwriting samples
3. Use cloud OCR (Google Vision, Azure OCR) for complex documents
4. Require users to manually enter data for handwritten receipts

**Trade-offs:**
- Option 1: Fast, cheap, but poor UX
- Option 2: Time-intensive, needs training data
- Option 3: Better accuracy, higher cost (~$1.50/1000 images)
- Option 4: Reliable but friction for users

**Current Implementation:** Falls back to LLM (if enabled), else placeholder values

**Decision Required:** Which approach aligns with product vision?

---

### Q2: LLM Fallback Strategy

**Context:** When OCR confidence is below threshold (80%), LLM can extract data.

**Options:**
1. Always use LLM fallback (higher cost, better accuracy)
2. Use LLM only for specific document types (invoices, ricevute)
3. Let user choose: auto-LLM vs manual entry
4. Cascade: OCR → LLM → Manual entry with each step optional

**Current Implementation:** LLM disabled by default (`LLM_ENABLED=false`)

**Questions:**
- What's the acceptable cost per scan?
- Should LLM usage be a premium feature?
- Privacy implications of sending receipt data to Azure OpenAI?

---

### Q3: Document Preprocessing Pipeline

**Context:** Image quality significantly affects OCR accuracy.

**Options for preprocessing:**
1. Basic: Grayscale + contrast only (current)
2. Advanced: Deskew, denoise, binarization
3. AI-assisted: Auto-crop, perspective correction
4. Manual: Let user crop/rotate before upload

**Trade-offs:**
- More preprocessing = slower upload
- Over-processing can degrade some documents
- Mobile photos often need rotation

**Decision Required:** How much preprocessing is acceptable?

---

## Authentication & User Management

### Q4: Guest vs Authenticated Scanning

**Context:** Users can scan without login, but can't save results.

**Options:**
1. Require login before any scan (friction but full data)
2. Allow guest scan, require login to save (current)
3. Allow guest scan + temporary save (24h), login to persist
4. Full guest mode with local storage only

**Questions:**
- What's the conversion rate expectation?
- Are guest scans valuable for analytics even if not saved?

---

### Q5: Multi-Device Sync Strategy

**Context:** User starts scan on mobile, wants to finish on desktop.

**Options:**
1. Real-time sync via Supabase Realtime
2. Manual sync button
3. QR code transfer
4. No multi-device support (v1)

**Current:** No sync implemented

**Decision Required:** Is this MVP or post-launch?

---

### Q6: Account Deletion & Data Retention

**Context:** GDPR requires data deletion capability.

**Options:**
1. Immediate hard delete (all data gone)
2. 30-day soft delete with recovery option
3. Anonymize data but keep for analytics
4. Delete user data, keep aggregated statistics

**Questions:**
- Legal review needed?
- What about payment records (legally required to keep)?

---

## Payments & Business Model

### Q7: Free Tier Limitations

**Context:** Currently free users can scan but not download PDF.

**Options:**
1. X free scans per month, then paywall
2. Free scan, paid PDF (current approach)
3. Free basic scan, paid detailed analysis
4. Time-limited free trial (7 days full access)

**Questions:**
- What's the target conversion rate?
- Should limitations be visible upfront or at download time?

---

### Q8: Subscription vs One-Time Payment

**Context:** Currently single purchase per scan/PDF.

**Options:**
1. One-time payment per PDF (current: €4.99)
2. Annual subscription for unlimited scans
3. Tiered plans (Starter, Pro, Business)
4. Pay-per-use credits system

**Questions:**
- Average scans per user per year?
- B2B potential (commercialisti)?

---

### Q9: Refund Policy

**Context:** No refund mechanism implemented.

**Options:**
1. No refunds (digital product)
2. 24-hour refund window
3. Case-by-case manual refunds
4. Automatic refund if scan failed

**Legal Requirements:**
- Italian consumer law may require 14-day withdrawal right
- Digital products have exceptions

**Decision Required:** Consult legal?

---

## Internationalization

### Q10: Language Support Priority

**Context:** App is Italian-only. Some UI has English comments.

**Options:**
1. Italian only (target market)
2. Italian + English (expats, international)
3. Italian + EU languages (Spanish, French, German)
4. Auto-detect browser language

**Questions:**
- Is there demand from non-Italian speakers?
- Tax rules are Italy-specific anyway

---

### Q11: Currency Support

**Context:** All amounts in EUR.

**Options:**
1. EUR only (Italy-focused)
2. Display local currency, charge EUR
3. Multi-currency payments

**Decision:** Likely EUR-only for MVP, but confirm.

---

## Technical Architecture

### Q12: PDF Generation Strategy

**Context:** PDFs currently regenerated on each request.

**Options:**
1. Generate once, cache forever
2. Generate once, invalidate on data change
3. Always regenerate (current)
4. Pre-generate after payment

**Trade-offs:**
- Caching: Storage cost, stale data risk
- Regenerate: CPU cost, consistent data

---

### Q13: Rate Limiting Approach

**Context:** No rate limiting implemented.

**Options:**
1. IP-based limits (simple, but VPN issues)
2. Token bucket per user (requires auth)
3. Sliding window per endpoint
4. Cloudflare/Vercel edge rate limiting

**Questions:**
- Expected traffic patterns?
- Abuse scenarios to protect against?

---

### Q14: Error Monitoring & Alerting

**Context:** Errors only logged to console.

**Options:**
1. Sentry (error tracking)
2. Vercel Analytics + Monitoring
3. Custom logging to Supabase
4. Multiple tools (Sentry + analytics)

**Decision Required:** Budget for monitoring tools?

---

### Q15: Mobile App Strategy

**Context:** Currently PWA-capable but no native app.

**Options:**
1. PWA only (current)
2. React Native app sharing web code
3. Native iOS/Android apps
4. Capacitor/Ionic wrapper

**Questions:**
- Is App Store presence important for trust?
- Camera integration needs for receipt capture?
- Push notification requirements?

---

## Decision Matrix

| Question | Impact | Urgency | Blocker? |
|----------|--------|---------|----------|
| Q1: OCR Accuracy | High | Medium | No |
| Q2: LLM Fallback | Medium | Low | No |
| Q3: Preprocessing | Medium | Medium | No |
| Q4: Guest Mode | High | High | Yes |
| Q5: Multi-Device | Low | Low | No |
| Q6: Data Deletion | Medium | High | GDPR |
| Q7: Free Tier | High | High | Yes |
| Q8: Subscription | High | Medium | No |
| Q9: Refund | Medium | High | Legal |
| Q10: Languages | Low | Low | No |
| Q11: Currency | Low | Low | No |
| Q12: PDF Caching | Medium | Low | No |
| Q13: Rate Limiting | High | Medium | Security |
| Q14: Monitoring | Medium | Medium | No |
| Q15: Mobile App | Medium | Low | No |

---

## Recommended Priority

### Must Decide Before Launch
1. Q4: Guest vs Authenticated (affects user flow)
2. Q7: Free Tier Limitations (affects monetization)
3. Q6: Account Deletion (GDPR compliance)
4. Q9: Refund Policy (legal compliance)

### Should Decide Before Launch
5. Q13: Rate Limiting (security)
6. Q1: OCR Accuracy (user experience)
7. Q14: Error Monitoring (operations)

### Can Decide Post-Launch
8. Q8: Subscription model (based on data)
9. Q2-Q3: OCR improvements (based on feedback)
10. Q5, Q10-Q12, Q15: Feature additions
