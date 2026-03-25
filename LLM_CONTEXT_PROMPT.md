# DEDOTTO.ai - Contesto Completo per Analisi LLM

> **Usa questo documento come prompt per chiedere a un LLM di analizzare il progetto**
> **Copia tutto il contenuto e incollalo nella chat con il tuo LLM**

> **Nota sull'approccio analitico:** Questo documento è *onesto* sul potenziale di mercato - né negativo, né eccessivamente ottimista, ma realistico. L'obiettivo è valutare oggettivamente se ogni feature/decisione ha un reale potenziale di mercato oppure no. Una valutazione onesta oggi previene sprechi di risorse domani.

---

## ISTRUZIONI PER L'LLM

Sei un esperto analista di software. Ti fornisco la documentazione completa del progetto DEDOTTO.ai. Analizza attentamente e rispondi alle mie domande su:
- Cosa è stato implementato e funziona
- Cosa manca ancora
- Cosa deve essere fixato
- Come procedere con lo sviluppo

---

## 1. DESCRIZIONE PROGETTO

**Nome:** DEDOTTO.ai
**Versione:** 0.1.0
**Scopo:** App web per scansionare scontrini/fatture italiane ed estrarre automaticamente le detrazioni fiscali per il 730

**Target Users:** Italiani 25-45 anni, tech-savvy ma pigri, che vogliono massimizzare le detrazioni senza commercialista

**Business Model:**
- Scansione gratuita
- Download PDF dettagliato: €4.99 (one-time)

---

## 2. TECH STACK

| Layer | Tecnologia | Stato |
|-------|------------|-------|
| Frontend | Next.js 14 (App Router) | ✅ Implementato |
| Styling | Tailwind CSS | ✅ Implementato |
| Language | TypeScript | ✅ Implementato |
| Database | PostgreSQL (Supabase) | ✅ Implementato |
| ORM | Prisma 7.3 | ✅ Implementato |
| Auth | Supabase Auth | ✅ Implementato |
| Storage | Supabase Storage | ✅ Implementato |
| OCR | Tesseract.js 5.1 | ✅ Implementato |
| LLM Fallback | Azure OpenAI (GPT-4o-mini) | ✅ Implementato (disabilitato default) |
| Payments | Stripe | ⚠️ Bug critici |
| Email | SendGrid | ✅ Implementato |
| PDF | pdf-lib | ✅ Implementato |
| Hosting | Vercel | 🔜 Da deployare |

---

## 3. STRUTTURA FILE PROGETTO

```
DEDOTTO.ai/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── page.tsx              # ✅ Landing page
│   │   ├── layout.tsx            # ✅ Root layout
│   │   ├── auth/
│   │   │   └── page.tsx          # ✅ Login (Magic Link + OAuth)
│   │   ├── auth/callback/
│   │   │   └── route.ts          # ✅ OAuth callback handler
│   │   ├── dashboard/
│   │   │   └── page.tsx          # ✅ Dashboard principale
│   │   ├── payment/
│   │   │   └── page.tsx          # ⚠️ Form pagamento (BUG PCI-DSS)
│   │   ├── legal/
│   │   │   └── page.tsx          # ✅ Privacy + Terms
│   │   ├── unsubscribe/
│   │   │   └── page.tsx          # ✅ Gestione email preferences
│   │   └── api/
│   │       ├── scan/
│   │       │   └── route.ts      # ✅ OCR processing endpoint
│   │       ├── pdf/
│   │       │   └── route.ts      # ✅ PDF generation
│   │       ├── payment/
│   │       │   ├── route.ts      # ✅ Create checkout session
│   │       │   ├── complete/
│   │       │   │   └── route.ts  # ⚠️ BUG enum status
│   │       │   └── webhook/
│   │       │       └── route.ts  # ⚠️ BUG security GET
│   │       ├── user/
│   │       │   └── sync/
│   │       │       └── route.ts  # ✅ Sync Supabase → Prisma
│   │       ├── cron/
│   │       │   ├── reminder-730/
│   │       │   │   └── route.ts  # ✅ Reminder scadenza 730
│   │       │   └── reminder-ristrutturazione/
│   │       │       └── route.ts  # ✅ Reminder rate ristrutturazione
│   │       └── unsubscribe/
│   │           └── route.ts      # ✅ API unsubscribe
│   │
│   ├── components/
│   │   ├── AuthProvider.tsx      # ✅ Context auth Supabase
│   │   ├── WarningsPanel.tsx     # ✅ Devils Advocate warnings UI
│   │   └── (altri componenti)
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts         # ✅ Browser client
│   │   │   ├── server.ts         # ✅ Server client
│   │   │   └── middleware.ts     # ✅ Auth middleware
│   │   ├── prisma.ts             # ✅ Prisma client singleton
│   │   ├── stripe.ts             # ⚠️ BUG API version invalida
│   │   ├── auth-client.ts        # ✅ Auth helper functions
│   │   ├── ocr-processor.ts      # ✅ Tesseract OCR wrapper
│   │   ├── llm-fallback.ts       # ✅ Azure OpenAI fallback
│   │   ├── irpef-rules.ts        # ✅ Regole fiscali IRPEF 2025/2026
│   │   ├── devils-advocate.ts    # ✅ Sistema warnings/rischi
│   │   ├── pdf-service.ts        # ✅ Generazione PDF
│   │   ├── email.ts              # ✅ SendGrid email service
│   │   └── storage.ts            # ✅ Supabase Storage helper
│   │
│   └── types/
│       └── index.ts              # ✅ TypeScript types
│
├── prisma/
│   └── schema.prisma             # ✅ Database schema
│
├── public/
│   ├── manifest.json             # ✅ PWA manifest
│   └── icons/                    # ✅ App icons
│
├── .env.example                  # ⚠️ Contiene credenziali reali!
├── .env.local                    # 🔒 Credenziali (non committato)
├── vercel.json                   # ✅ Cron jobs config
├── package.json                  # ✅ Dependencies
├── tsconfig.json                 # ✅ TypeScript config
├── tailwind.config.js            # ✅ Tailwind config
└── next.config.js                # ✅ Next.js config
```

---

## 4. DATABASE SCHEMA (Prisma)

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  supabaseId    String?   @unique
  isPremium     Boolean   @default(false)
  premiumSince  DateTime?
  reminderOptIn Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  scans         Scan[]
}

model Scan {
  id            String        @id @default(cuid())
  userId        String?
  user          User?         @relation(fields: [userId], references: [id])
  imageUrl      String?
  rawText       String?
  confidence    Float?
  paymentStatus PaymentStatus @default(pending)
  paidAt        DateTime?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  detrazioni    Detrazione[]
}

model Detrazione {
  id              String   @id @default(cuid())
  scanId          String
  scan            Scan     @relation(fields: [scanId], references: [id])
  categoria       String   // sanitarie, istruzione, ristrutturazione, etc.
  descrizione     String?
  importoSpeso    Float
  percentuale     Float    // 19%, 50%, etc.
  importoDetraibile Float
  annoCompetenza  Int
  rateResidue     Int?     // per ristrutturazioni pluriennali
  createdAt       DateTime @default(now())
}

enum PaymentStatus {
  pending
  completed
  failed
  refunded
}
```

---

## 5. FUNZIONALITÀ IMPLEMENTATE

### ✅ Completamente Funzionanti

| Feature | Descrizione | File Principali |
|---------|-------------|-----------------|
| Landing Page | Homepage con hero, features, pricing | `src/app/page.tsx` |
| Auth Magic Link | Login via email link | `src/app/auth/page.tsx` |
| Auth OAuth | Google + Apple sign-in | `src/lib/auth-client.ts` |
| Dev Mode Bypass | Skip auth in development | `src/app/auth/page.tsx:216` |
| Dashboard | Upload scontrino, vedi risultati | `src/app/dashboard/page.tsx` |
| OCR Processing | Estrazione testo da immagini | `src/lib/ocr-processor.ts` |
| LLM Fallback | Azure OpenAI quando OCR fallisce | `src/lib/llm-fallback.ts` |
| IRPEF Rules | Calcolo detrazioni 2025/2026 | `src/lib/irpef-rules.ts` |
| Devils Advocate | Warnings su potenziali problemi | `src/lib/devils-advocate.ts` |
| PDF Generation | Report PDF scaricabile | `src/lib/pdf-service.ts` |
| Email Welcome | Email con PDF dopo registrazione | `src/lib/email.ts` |
| Email Payment | Conferma pagamento | `src/lib/email.ts` |
| Email Reminders | Cron per scadenze 730 | `src/app/api/cron/` |
| Unsubscribe | Opt-out email | `src/app/unsubscribe/` |
| Legal Pages | Privacy + Terms | `src/app/legal/page.tsx` |
| User Sync | Supabase → Prisma sync | `src/app/api/user/sync/` |

### ⚠️ Implementate ma con BUG CRITICI

| Feature | Bug | Severità |
|---------|-----|----------|
| Stripe Integration | API version `'2025-12-15.clover'` non valida | 🔴 CRITICO |
| Payment Form | Input carte raw (viola PCI-DSS) | 🔴 CRITICO |
| Payment Complete | Enum `'paid'` invece di `'completed'` | 🔴 CRITICO |
| Payment Webhook | GET endpoint senza auth | 🔴 CRITICO |
| Cron Auth | Auth opzionale se CRON_SECRET non settato | 🟠 ALTO |

### ❌ NON Implementate (Mancanti)

| Feature | Priorità | Effort |
|---------|----------|--------|
| Error Boundaries | 🔴 Critico | 2-4h |
| 404 Page | 🔴 Critico | 1h |
| Rate Limiting | 🔴 Critico | 4-6h |
| Env Validation | 🔴 Critico | 2h |
| CORS Config | 🟠 Alto | 1h |
| User Profile Page | 🟠 Alto | 4-6h |
| Scan History Page | 🟠 Alto | 6-8h |
| Structured Logging | 🟠 Alto | 4-6h |
| Database Indexes | 🟠 Alto | 2h |
| Mobile Menu | 🟠 Alto | 2-3h |
| i18n/Translations | 🟡 Medio | 8-12h |
| PWA Offline | 🟡 Medio | 4-6h |
| Dark Mode | 🟡 Medio | 6-8h |
| Unit Tests | 🟡 Medio | 16-24h |
| E2E Tests | 🟡 Medio | 12-16h |

---

## 6. API ENDPOINTS

| Method | Endpoint | Auth | Stato |
|--------|----------|------|-------|
| POST | `/api/scan` | Optional | ✅ |
| GET | `/api/pdf?scanId=xxx` | Required | ✅ |
| POST | `/api/payment` | Required | ⚠️ Bug |
| POST | `/api/payment/complete` | Required | ⚠️ Bug |
| POST | `/api/payment/webhook` | Stripe Sig | ⚠️ Bug |
| GET | `/api/payment/webhook` | None! | ⚠️ Bug |
| POST | `/api/user/sync` | Required | ✅ |
| GET | `/api/cron/reminder-730` | Cron Secret | ✅ |
| GET | `/api/cron/reminder-ristrutturazione` | Cron Secret | ✅ |
| POST | `/api/unsubscribe` | Token | ✅ |

---

## 7. VARIABILI AMBIENTE RICHIESTE

```env
# REQUIRED
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_PRICE_ID=price_...
STRIPE_WEBHOOK_SECRET=whsec_...

# OPTIONAL
LLM_ENABLED=false
AZURE_OPENAI_API_KEY=...
AZURE_API_BASE=https://...
SENDGRID_API_KEY=SG....
CRON_SECRET=...
```

---

## 8. FLUSSI UTENTE PRINCIPALI

### Flusso 1: Scansione Gratuita
```
Landing → Auth (opzionale) → Dashboard → Upload Scontrino →
OCR Processing → Mostra Detrazioni + Warnings →
[Se non loggato: prompt login per salvare]
```

### Flusso 2: Acquisto PDF
```
Dashboard con risultati → Click "Scarica PDF" →
Redirect Stripe Checkout → Pagamento →
Webhook aggiorna DB → Redirect success page →
Download PDF + Email conferma
```

### Flusso 3: Reminder Automatici
```
Cron (Vercel) → API reminder-730 →
Query utenti con detrazioni non dichiarate →
Send email via SendGrid →
Link a dashboard per completare
```

---

## 9. CATEGORIE DETRAZIONI SUPPORTATE

| Categoria | Percentuale | Limite | Stato |
|-----------|-------------|--------|-------|
| Spese Sanitarie | 19% | Oltre €129.11 | ✅ |
| Spese Istruzione | 19% | Max €800/figlio | ✅ |
| Interessi Mutuo | 19% | Max €4,000 | ✅ |
| Affitto | 19% | Varia per reddito | ✅ |
| Ristrutturazione | 50% | Max €96,000 (10 anni) | ✅ |
| Ecobonus | 50-65% | Varia per tipo | ✅ |
| Bonus Mobili | 50% | Max €8,000 | ✅ |
| Spese Funebri | 19% | Max €1,550 | ✅ |
| Spese Veterinarie | 19% | Max €550 | ✅ |
| Donazioni | 26-30% | Varia | ✅ |

---

## 10. WARNINGS DEVILS ADVOCATE

Il sistema analizza le detrazioni e genera warnings per:

| Tipo | Descrizione |
|------|-------------|
| `soglia_reddito` | Reddito basso, attenzione alla capienza |
| `capienza` | Detrazioni superano IRPEF dovuta |
| `duplicato` | Possibile detrazione duplicata |
| `importo_anomalo` | Importo insolitamente alto |
| `documenti_mancanti` | Ricorda di conservare documenti |
| `verifica_caf` | Consiglia verifica con CAF |

---

## 11. PROBLEMI CRITICI DA FIXARE

### BUG 1: Stripe API Version
**File:** `src/lib/stripe.ts:8`
**Problema:** `apiVersion: '2025-12-15.clover'` non esiste
**Fix:** Usare `'2024-12-18.acacia'` o versione valida

### BUG 2: PCI-DSS Violation
**File:** `src/app/payment/page.tsx:45-55`
**Problema:** Input carte raw `useState('')` per cardNumber, expiry, cvc
**Fix:** Usare Stripe Elements `<CardElement />`

### BUG 3: Payment Status Enum
**File:** `src/app/api/payment/complete/route.ts:48`
**Problema:** `status: 'paid'` invece di `status: 'completed'`
**Fix:** Cambiare in `'completed'` per matchare Prisma enum

### BUG 4: Webhook Security
**File:** `src/app/api/payment/webhook/route.ts:115`
**Problema:** GET handler espone dati senza auth
**Fix:** Rimuovere GET handler o aggiungere auth

### BUG 5: Credenziali Esposte
**File:** `.env.example:60-62`
**Problema:** Chiavi Stripe test reali visibili
**Fix:** Ruotare chiavi e usare placeholder

---

## 12. DOMANDE APERTE (Decisioni Richieste)

1. **OCR Accuracy:** Accettare 60-70% per manoscritti o investire in ML?
2. **Guest Mode:** Permettere scan senza login?
3. **Free Tier:** Quanti scan gratuiti al mese?
4. **Refund Policy:** 14 giorni? Nessun rimborso?
5. **Multi-lingua:** Solo italiano o anche inglese?
6. **Mobile App:** Solo PWA o anche native?

---

## 13. METRICHE ATTUALI

- **Copertura Test:** 0%
- **TypeScript Errors:** 0 (compila)
- **ESLint Warnings:** ~15
- **Console.log nel codice:** ~45
- **TODO comments:** ~12
- **Issues totali identificati:** 82

---

## DOMANDE CHE PUOI FARE ALL'LLM

Dopo aver copiato questo documento, puoi chiedere:

1. "Cosa manca per andare in produzione?"
2. "Come fixo il bug del PCI-DSS?"
3. "Qual è la priorità dei fix?"
4. "Come implemento [feature X]?"
5. "Il mio schema database è corretto?"
6. "Come aggiungo i test?"
7. "Quali sono i rischi di sicurezza?"
8. "Come ottimizzo le performance?"

---

## FINE DOCUMENTO CONTESTO

*Ultimo aggiornamento: 2026-01-23*
*Versione codebase: 0.1.0*
*Issues totali: 82*
*Stato: NON production-ready*
