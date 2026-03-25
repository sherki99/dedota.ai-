# THE ONE: Italian Consumer AI Agent ("RisparmIA" / "SalvaSoldi AI")

> Round 5. 25+ agents. 800+ searches. This is the convergence point.

---

## What It Is (One Sentence)

An AI agent that scans your email, finds every way you're losing money (subscriptions, overcharges, missed deductions, unfair bills), and then ACTS on your behalf — cancels, negotiates, files claims, recovers money. You pay 20% of what it saves you. Zero risk.c

---

## Why THIS Idea Specifically

### Convergence from 5 rounds of research:

| Research Round | What it found | Connection |
|---------------|--------------|------------|
| Round 1-3 (12 agents) | SubKiller: Italian sub management gap | Email scanning + subscription detection |
| Round 1-3 (12 agents) | DEDOTTO v2.0: 60/81 deductions underused | Tax deduction recovery |
| Round 4 (9 agents) | ChiamaPerMe: AI calls companies for you | Agent ACTS on your behalf |
| Round 4 (9 agents) | Pine AI: $1.1M revenue, US-only | Proven consumer agent model |
| Round 5 (2 agents) | "Agent for the OTHER side" is the biggest gap | Consumer-side agents are empty |
| Round 5 (2 agents) | PEC email is easier than phone calls | Technical advantage in Italy |
| All rounds | Italian consumer AI market = ZERO competition | Empty market |
| All rounds | User has 70% of DEDOTTO already built | Head start |

**5 rounds of independent research all point to the same product.**

---

## The Product

### Core Workflow (LangGraph Multi-Agent System)

```
ONBOARDING:
├── Connect email (Gmail/Outlook OAuth)
├── Connect PEC email
├── Optional: Upload Cassetto Fiscale access or last 730
└── Optional: Connect bank (open banking via Fabrick/Tink)

SCANNER AGENTS (run continuously):
├── Agent 1: SUBSCRIPTION DETECTOR
│   ├── Scan email for recurring payment receipts
│   ├── Identify all active subscriptions
│   ├── Calculate total monthly/yearly spend
│   ├── Flag: unused (no login in 90 days), duplicate, cheaper alternatives
│   └── Score each sub: keep / review / cancel
│
├── Agent 2: OVERCHARGE DETECTOR
│   ├── Scan utility bills (luce, gas, telefono, internet)
│   ├── Compare rates to current market offers
│   ├── Detect: billing errors, unauthorized charges, rate increases
│   ├── Calculate potential savings from switching
│   └── Flag: "You're paying €X more than market average"
│
├── Agent 3: TAX DEDUCTION FINDER (DEDOTTO core)
│   ├── Analyze receipts and purchase history
│   ├── Cross-reference with ALL 81 Italian tax deductions
│   ├── Identify deductions missed in previous 730 filings
│   ├── Calculate: "You left €X on the table in the last 5 years"
│   └── Generate: complete list of claimable deductions with documentation
│
└── Agent 4: CONTRACT/RENEWAL WATCHER
    ├── Detect upcoming contract renewals (insurance, phone, gym, etc.)
    ├── Flag auto-renewal clauses before they trigger
    ├── Compare renewal price vs market alternatives
    └── Alert: "Your insurance renews in 30 days at €X. Market average is €Y."

ACTION AGENTS (triggered by user approval):
├── Agent 5: CANCELLATION AGENT
│   ├── User approves cancellation
│   ├── Look up provider's cancellation process
│   ├── Draft formal disdetta letter (Italian legal format)
│   ├── Send via PEC (legally binding in Italy)
│   ├── Track confirmation receipt
│   └── Follow up if no response in 15 days
│
├── Agent 6: NEGOTIATION AGENT
│   ├── User approves negotiation
│   ├── Research current market offers from competitors
│   ├── Draft reclamo / richiesta riduzione tariffaria
│   ├── Send via PEC to provider's reclami address
│   ├── If rejected → escalate to AGCOM/ARERA conciliation
│   ├── Track all communications
│   └── Report outcome
│
├── Agent 7: TAX RECOVERY AGENT
│   ├── User approves filing amended return
│   ├── Compile complete documentation for each deduction
│   ├── Generate pre-filled 730 integrativo or Modello Redditi
│   ├── Either: file directly via Cassetto Fiscale
│   ├── Or: generate ready-to-submit package for CAF/commercialista
│   └── Track refund status
│
└── Agent 8: SWITCHING AGENT
    ├── User approves switching provider
    ├── Compare all available offers (Switcho-style, but for one user)
    ├── Pre-fill application for new provider
    ├── Handle portability/migration (especially for telecom)
    ├── Send disdetta to old provider via PEC
    └── Confirm switch completion

DASHBOARD:
├── Total saved this year: €X
├── Actions taken: Y cancellations, Z negotiations, W deductions recovered
├── Pending actions awaiting your approval
├── Monthly savings trend
└── "Share your savings" → viral mechanic
```

---

## Why PEC Makes This EASIER Than Pine AI

Pine AI in the US has to MAKE PHONE CALLS to companies. This is:
- Expensive (voice AI infrastructure: $0.05-0.13/min)
- Unreliable (accents, background noise, IVR navigation)
- Slow (45-minute hold times)
- Hard to automate perfectly

In Italy, most formal communications happen via **PEC (Posta Elettronica Certificata)**:
- PEC has legal value equivalent to registered mail
- PEC is structured (email format, automatable)
- PEC delivery is INSTANT and tracked
- Every Italian company MUST have a PEC address (legally required)
- Every Italian citizen can get PEC (€6-10/year)
- Disdetta (cancellation) via PEC is legally binding

**This means your agent can TAKE REAL LEGAL ACTIONS via email automation — no voice AI needed for v1.**

---

## Revenue Model

### Commission-based (Pine AI proven model)
- **20% of documented savings**
- User saves €500/year → you earn €100
- User saves €2,000/year → you earn €400
- Average Italian household waste on subs/overcharges: estimated €500-1,500/year
- Average missed tax deductions: estimated €300-800/year
- **Total addressable savings per user: €800-2,300/year**
- **Revenue per user: €160-460/year**

### Why commission wins over subscription:
- ZERO risk to user (no savings = no payment)
- Self-selecting: only users who save money pay you
- Natural viral mechanic: "This app saved me €847 and cost me €170"
- No churn problem: if the agent saves money, user keeps paying
- Aligns YOUR incentive with USER's interest perfectly

### Path to €1M:
- Average revenue per active user: €250/year
- Need 4,000 active paying users
- Italy has 26M households
- 4,000 = 0.015% of households
- With viral "I saved €X" mechanic + TikTok → achievable in 6-12 months

---

## Build Plan (From Your Current State)

### You Already Have:
- DEDOTTO 70% built (tax deduction scanning)
- Next.js/TypeScript/React stack
- LangGraph expertise
- Understanding of Italian tax system

### Phase 1: MVP (Weeks 1-4)
**Goal: Email scanning + subscription detection + one action type (PEC cancellation)**

- Week 1: Gmail/Outlook OAuth integration, email scanning pipeline
  - Detect recurring payments from email receipts
  - Build subscription dashboard
- Week 2: PEC integration (certified email sending)
  - Research PEC API providers (Aruba PEC, Legalmail API, Register.it)
  - Build disdetta letter template system
  - Test PEC sending and tracking
- Week 3: Integrate DEDOTTO tax scanning (your existing 70%)
  - Connect receipt analysis to deduction matching
  - "You left €X on the table" calculation
- Week 4: Dashboard + commission tracking
  - Show total savings found
  - User approval flow (approve each action before agent acts)
  - Stripe payment for commission on documented savings

### Phase 2: Growth (Weeks 5-8)
- Add overcharge detection (utility bill comparison)
- Add contract renewal monitoring
- Add negotiation agent (reclamo via PEC)
- TikTok launch: "I scanned my email and found €1,200 I was wasting"
- Referral system: "Share your savings, get 1 month free"

### Phase 3: Scale (Months 3-6)
- Add open banking integration (Fabrick/CBI Globe) for bank transaction scanning
- Add Cassetto Fiscale integration for tax filing
- Add switching agent (compare and switch providers)
- Add insurance claims agent
- B2B: offer to commercialisti/CAF as white-label tool

---

## Why This Is THE One

### It passes every filter we've developed:

| Filter | Score | Evidence |
|--------|-------|---------|
| **Real pain?** | 10/10 | 202K energy complaints/year, billions wasted on subs, missed deductions |
| **People will pay?** | 10/10 | Pine AI: $1.1M revenue on commission model. Switcho: €12M revenue |
| **Agentic AI needed?** | 10/10 | Multi-step: scan → detect → analyze → draft → send PEC → track → follow up |
| **LangGraph fit?** | 10/10 | 8 specialized agents, branching logic, state persistence, human-in-the-loop |
| **Buildable in 4-6 weeks?** | 9/10 | You have 70% of DEDOTTO + Next.js stack + LangGraph expertise |
| **Italian market gap?** | 10/10 | ZERO consumer AI agents in Italy. Pine AI is US-only. |
| **Viral potential?** | 10/10 | "This app saved me €847" is inherently shareable |
| **No cold sales calls?** | 10/10 | Consumer product, commission model, TikTok distribution |
| **Survives churn?** | 9/10 | Commission = no monthly fee to cancel. If agent saves money, user stays. |
| **Can reach €1M?** | 8/10 | 4,000 users × €250/year. 0.015% of Italian households. |
| **Competitive moat?** | 8/10 | LangGraph agent complexity + Italian legal knowledge + PEC integration |

**Total: 94/110 — highest score of ANY idea across ALL rounds**

### vs. Previous top ideas:

| Idea | Score | Problem |
|------|-------|---------|
| SubKiller (Round 1-3) | 70/110 | €4.99/mo → 77% churn. Doesn't ACT, only detects. |
| DEDOTTO v2.0 (Round 1-3) | 55/110 | BonusX exists (600K users). Scan-only, not agentic. |
| Proposal Agent (Round 4) | 65/110 | B2B, requires sales calls, boring. |
| CaloAI (Round 4) | 75/110 | Great but simple GPT wrapper, no LangGraph moat. |
| THIS (Round 5) | 94/110 | Merges 3 ideas, agentic, proven model, head start. |

---

## Competitors (Honest Assessment)

| Competitor | What they do | What they DON'T do |
|-----------|-------------|-------------------|
| **Switcho** (Italy, €12M rev) | Compares and switches utility providers | Doesn't scan email, detect subs, fight overcharges, or file tax claims |
| **BonusX** (Italy, 600K users) | Helps file for government bonuses | Doesn't scan email, cancel subs, negotiate bills, or act autonomously |
| **Satispay** (Italy, 5M users) | Payment app with cashback | Doesn't analyze spending or take actions on your behalf |
| **Pine AI** (US, $1.1M rev) | Calls US companies for you | US-only, English-only, phone-based (not PEC) |
| **Rocket Money** (US, $100M+ rev) | Cancels subs, negotiates bills | US-only, phone-based, no tax deductions |
| **DoNotPay** (US) | Legal document generator | US-only, not truly agentic, legal troubles |

**Nobody combines: email scanning + subscription detection + overcharge detection + tax deduction recovery + autonomous PEC-based action — in Italian.**

---

## The Name

Options (domain availability should be checked):
- **RisparmIA** (Risparmi + IA = Savings + AI) — clever Italian wordplay
- **SalvaSoldi AI** (Save Money AI) — clear and direct
- **AgenteSoldi** (Money Agent) — emphasizes the agent aspect
- **TuttoRisparmio AI** (All Savings AI) — comprehensive feel
- **DEDOTTO.ai** (your existing domain!) — evolve from tax scanner to full money agent

Recommendation: **Start with DEDOTTO.ai** (you own it), rebrand to broader money agent later when you've validated the expanded product.

---

## Sources (All Rounds Combined)

- Pine AI: $1.1M revenue (GetLatka), 20% commission model (19pine.ai)
- Switcho: €12M revenue, 2M+ bills analyzed (batista70phone)
- BonusX: 600K users (bonusx.it)
- ARERA: 202,784 energy complaints 2024, +19.5% YoY
- Italian PEC: legally binding, every company must have one
- Cal AI: $12M/yr from 2 teenagers (CNBC, TechCrunch)
- Harvey AI: $195M ARR from legal agents (CNBC)
- Sierra: $100M ARR from customer service agents (TechCrunch)
- ChartMogul: 77% annual churn for products under $50/month
- Commission model eliminates churn problem (you only earn when user saves)
- n8n: $40M ARR for workflow automation (TechCrunch)
- Accordance: $13M raised for tax agent (CPA Practice Advisor)
- 60/81 Italian deductions used by <1% of taxpayers (DEDOTTO research)
- 41M Italian tax filers, 26M households
- Italy's 4.4M SMEs, 5.4M foreign residents
- Open banking in Italy: Fabrick, CBI Globe, Tink
