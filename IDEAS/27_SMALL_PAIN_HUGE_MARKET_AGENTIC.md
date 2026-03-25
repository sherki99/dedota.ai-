# Round 11: Small Problem, Huge Market, Agentic AI

> The pattern: a task that takes 30-60 min, is annoying, happens regularly,
> and millions of people would pay €5-50 to make it go away.
> Must be agentic (multi-step, tool-using, stateful) = LangGraph advantage.

---

## #1: AI AGENT THAT READS YOUR CONTRACTS AND FINDS WHERE YOU'RE LOSING MONEY

### The Problem (TINY but UNIVERSAL)
Every person has 5-15 active contracts they NEVER read:
- Phone plan (€20-50/month)
- Internet (€25-40/month)
- Electricity (€50-150/month)
- Gas (€50-200/month)
- Insurance — car, home, health (€500-2,000/year)
- Gym (€30-60/month)
- Streaming subscriptions (€10-40/month)
- Bank account fees (€50-200/year)
- Rental agreement (hidden clauses)

**People overpay by €500-2,000/year** because:
- They signed 2 years ago and forgot
- Better deals exist but they don't know
- Contracts auto-renewed at higher rates
- Hidden fees they never noticed
- They're in the wrong tariff for their usage

**Nobody reads contracts. Everyone knows they're getting screwed. Everyone is too busy/lazy to fix it.**

### What the Agent Does (LangGraph Workflow)

```
UploadNode → User uploads contracts (PDF/photo) or forwards confirmation emails
    ↓
ReadNode → OCR + GPT-4 extracts:
    - Monthly/annual cost
    - Contract end date / renewal date
    - Cancellation notice period
    - Hidden fees, penalties
    - Rate type (fixed/variable)
    - What's actually included vs what you use
    ↓
AnalyzeNode → For each contract:
    - Flag: overpriced? (compare to market rates)
    - Flag: hidden fees? (admin fees, activation costs, early termination)
    - Flag: auto-renewal trap? (date approaching, penalty if you don't act)
    - Flag: wrong plan? (paying for 100GB when you use 5GB)
    ↓
CompareNode → Search market for better alternatives:
    - Phone: query Segugio.it/SosTariffe rates
    - Energy: query ARERA comparison tool
    - Insurance: query Facile.it/Segugio.it
    - Internet: check current offers from providers
    ↓
ReportNode → "You're overpaying €1,247/year. Here's the breakdown:"
    - Phone: €15/month too much (better plan exists at provider X)
    - Electricity: €22/month too much (wrong tariff for your consumption)
    - Insurance: €180/year too much (same coverage cheaper at Y)
    - Gym: €20/month and you haven't gone in 3 months
    ↓
ActionNode → For each saving:
    - [ONE CLICK] Switch to better plan (API/affiliate)
    - [ONE CLICK] Cancel unused service (generate disdetta, send via PEC)
    - [ONE CLICK] Negotiate (AI drafts reclamo email)
    ↓
TrackNode → Monitor new contracts, alert before renewals
```

### Why People WILL Pay
- **"Show the number"** = 40%+ conversion (proven by every comparison site)
- Loss aversion: "You're LOSING €1,247/year" is 2x more powerful than "save €1,247"
- Free scan → paid action (only pay when you save)
- Commission model: 25-30% of first year savings (like Billshark 40%, Trim 33%)
- Or flat: €29 one-time per contract switched/cancelled

### The Market
- **60 million Italians**, each with 5-15 contracts
- Italy's switching market: Segugio.it (public company), Facile.it (€800M+ valuation), Switcho (funded startup)
- **But NONE of them READ your contracts.** They only compare NEW offers. They don't analyze what you ALREADY have.
- Billshark ($3.8M/yr) + Trim (acquired for $50M+) proved this works in US
- **Jerry** (insurance switching): $233M raised, 5M users

### Italian Specific Gap
- Switcho: compares offers but you must INPUT your current plan manually
- Segugio.it / Facile.it: comparison sites, not contract analyzers
- Billoo: only energy bills, AI analysis but limited scope
- **NOBODY**: upload ALL your contracts → AI reads them → tells you EXACTLY where you're losing money → fixes it with one click

### Build: 3-4 Weeks
- Week 1: OCR contract reader (Tesseract from DEDOTTO + GPT-4)
- Week 2: Market comparison engine (scrape/API Segugio, SosTariffe, ARERA)
- Week 3: LangGraph action workflow (switch, cancel via PEC, negotiate)
- Week 4: Dashboard, payment, launch

### LangGraph Fit: 10/10
Multi-step: read → analyze → compare → recommend → act → track. Branching: different action per contract type. Tool use: OCR, APIs, PEC. Human-in-the-loop: user approves each action.

### Revenue Model
- **Free**: Scan up to 3 contracts, see how much you're overpaying
- **Pay-per-action**: €19-29 per contract switched/cancelled
- **Or commission**: 25% of first-year savings
- **Or subscription**: €4.99/month for continuous monitoring + auto-optimization

### Path to €1M
- Commission model: Average €300 saved/user × 25% = €75/user
- 13,300 users = **€1M**
- Or flat fee: 35,000 actions × €29 = **€1M**
- Or subscription: 16,700 users × €4.99/month × 12 = **€1M**

### Score: 47/50

---

## #2: AI AGENT THAT DOES "THE ANNOYING CALL" FOR YOU

### The Problem (EVERYONE Hates This)
You need to call:
- Your bank (explain a charge, request a document)
- Your utility company (meter reading, billing error, switch plan)
- Insurance (file claim, ask about coverage)
- Phone company (cancel, downgrade, dispute)
- Government office (INPS, Agenzia Entrate, ASL — appointment, document, question)
- Airline (rebooking, refund, complaint)

What happens:
1. Navigate automated menu (press 1, press 3, press 7...)
2. Wait on hold: **average 25 minutes** (some offices: 2+ hours)
3. Explain your problem to someone who doesn't care
4. Get transferred, re-explain everything
5. Maybe it gets resolved. Maybe you need to call back.

**This wastes HOURS per month for every person.** And most people AVOID making these calls, losing money in the process.

### What the Agent Does

```
RequestNode → User describes issue in chat/voice:
    "My phone bill is wrong, I was charged €49 instead of €29"
    ↓
PrepareNode → Agent gathers all needed info:
    - Account number, contract details
    - Specific issue and desired outcome
    - Relevant law/regulation (if applicable)
    ↓
CallNode → AI voice agent (Vapi/Bland/ElevenLabs):
    - Calls the company
    - Navigates IVR menu
    - Waits on hold (AI waits, you don't)
    - When human answers: explains issue, requests resolution
    - If transferred: re-explains (knows full context)
    ↓
ResolveNode → Outcome:
    - Resolved? → Confirm to user with transcript
    - Need user input? → Patch in user at the right moment
    - Need follow-up? → Schedule next call
    - Need written complaint? → Generate and send via PEC
    ↓
DocumentNode → Save transcript, confirmation, reference numbers
```

### Why People WILL Pay
- **Time = money.** An hour on hold is worth €20-50 to most people
- **Avoidance cost**: People LOSE money by avoiding calls (unclaimed refunds, billing errors left unfixed)
- Pay per call: €5-15 per issue resolved
- Or subscription: €9.99/month unlimited calls

### The Market
- SuperDial: $15M Series A — automates insurance calls for healthcare providers
- Beside: $32M raised, 20K customers — AI receptionist
- AI voice agent market: **$45 billion** by 2025
- **Every adult** needs to make 3-10 annoying calls per month
- Italy: 60M adults × average 5 annoying calls/month = **300M calls/month**

### Italian Specific Gap
- ZERO Italian AI call agent for consumers
- Italian IVR systems are notoriously bad
- Italian bureaucracy adds: INPS, Agenzia Entrate, ASL, Comune
- PEC integration adds value (when call doesn't work → send PEC)

### Build: 4-5 Weeks (Harder)
- Week 1-2: Voice AI integration (Vapi/Bland API + Italian voice)
- Week 3: IVR navigation engine (map common company phone trees)
- Week 4: LangGraph orchestration (prepare → call → resolve → document)
- Week 5: User dashboard, payment, launch

### LangGraph Fit: 10/10
THE most agentic use case: multi-step phone call with branching (IVR navigation), tool use (voice API, PEC), state management (call context), human-in-the-loop (patch in user).

### Challenge
- Voice AI in Italian is less mature than English
- Mapping IVR trees takes manual work initially
- Companies may block automated callers (though SuperDial proves it works)

### Revenue Model
- **Free**: First call free (show value)
- **Per call**: €5-9 per resolved issue
- **Subscription**: €9.99/month unlimited
- **Premium**: €19.99/month includes PEC + written complaints

### Path to €1M
- Per call: 125K resolved calls × €8 = **€1M**
- Subscription: 8,400 users × €9.99/month × 12 = **€1M**

### Score: 44/50

---

## #3: AI AGENT THAT AUTO-APPLIES TO JOBS FOR YOU

### The Problem (Millions of Job Seekers)
Job hunting in 2025-2026:
- Browse 5+ job sites daily (LinkedIn, Indeed, InfoJobs, Glassdoor, Monster, Subito)
- Read 50+ listings to find 5 that match
- For each application: customize CV, write cover letter, fill in 20+ form fields
- **Each application takes 30-60 minutes**
- Apply to 10-20 jobs/week = **15-20 hours/week** of soul-crushing work
- Most get NO response

### What the Agent Does

```
ProfileNode → User uploads CV + sets preferences:
    - Role, seniority, salary range, location, remote/hybrid/office
    - Skills, experience, languages
    - Companies to target / avoid
    ↓
ScanNode → Agent monitors job boards daily:
    - LinkedIn, Indeed, InfoJobs (Italy), Glassdoor, company career pages
    - Filters by match score (skills, experience, location, salary)
    ↓
MatchNode → Score each job 0-100:
    - How well does this match your profile?
    - Salary range alignment?
    - Company culture fit?
    - Growth potential?
    ↓
PrepareNode → For top matches:
    - Customize CV for this specific role
    - Write tailored cover letter referencing company + role
    - Pre-fill application form fields
    ↓
ApplyNode → Submit application:
    - Auto-fill job site forms
    - Upload customized CV + cover letter
    - Track submission confirmation
    ↓
TrackNode → Dashboard:
    - Applied: 45 jobs this week
    - Views: 12
    - Responses: 3
    - Interviews: 1
    - Insights: "Your profile converts best for [role type]"
```

### Why People WILL Pay
- Job seekers are **desperate** — willing to pay for ANY advantage
- Time savings: 15-20 hours/week → 30 minutes/week
- Better results: AI customization per role = higher response rate
- **LazyApply**: $250K+ MRR, auto-applies to 1000+ jobs
- **Sonara**: AI job agent, growing rapidly
- **Massive market**: 1.5M unemployed in Italy + millions actively looking to change

### Italian Market Gap
- LazyApply: English-first, US-focused, doesn't support InfoJobs (Italy's #1 job site)
- Sonara: Not available in Italian
- LinkedIn Easy Apply: basic, no customization
- **ZERO Italian AI job application agent**

### Build: 3-4 Weeks
- Week 1: Job scraper (LinkedIn, Indeed, InfoJobs Italy)
- Week 2: LangGraph matching + CV/cover letter customization
- Week 3: Auto-apply engine (form filling, submission)
- Week 4: Dashboard, tracking, payment

### Revenue
- **€19.99/month** for 50 auto-applications/month
- **€39.99/month** for unlimited + priority matching
- Or per-application: €1-2 per auto-apply

### Path to €1M
- 4,200 subscribers × €19.99/month × 12 = **€1M**
- Italy: 1.5M unemployed + 3M+ actively looking = massive TAM

### Score: 43/50

---

## #4: AI AGENT THAT MANAGES YOUR HOME (MAINTENANCE + REPAIRS + BILLS)

### The Problem (Every Homeowner/Renter)
Your home constantly needs attention:
- Boiler service (annual, mandatory in Italy = "controllo caldaia")
- Appliance breaks (washing machine, fridge, oven)
- Plumber, electrician, handyman — who's good? What's a fair price?
- Bills: are they correct? Am I overpaying?
- Insurance: is my coverage adequate?
- Condominio: assemblies, decisions, payments
- Seasonal: winterization, AC service, garden, gutter cleaning
- Documents: catasto, APE certificate, home insurance renewal

**Nobody manages this. Things break, people panic, they call the first Google result and overpay.**

### What the Agent Does

```
OnboardNode → User tells agent about their home:
    - Type (apartment/house), size, age
    - Appliances and their ages
    - Current contracts (gas, electricity, internet, insurance)
    - Location
    ↓
CalendarNode → Automatic maintenance schedule:
    - Feb: Controllo caldaia (mandatory)
    - Mar: AC service before summer
    - Jun: Pest control
    - Oct: Gutter cleaning, winterization
    - Annual: Extinguisher check, smoke detectors
    ↓
AlertNode → "Your boiler service is due. I found 3 rated technicians near you:
    - Mario Rossi ★4.8 — €85
    - TecnoService ★4.5 — €95
    - CaldaieSì ★4.2 — €70
    Want me to book one?"
    ↓
EmergencyNode → "My washing machine is leaking!"
    → Diagnose from photo/description
    → If warranty: draft claim, send to manufacturer
    → If repair needed: find rated technician, get quote, book
    → If replace: compare prices, suggest best model for your needs
    ↓
BillMonitorNode → Track all home-related bills:
    - Flag anomalies ("Your gas bill is 40% higher than last month")
    - Suggest better plans
    - Alert before contract renewals
```

### Why People WILL Pay
- **Every homeowner** has this pain (in Italy: 72% are homeowners)
- Emergency repairs: people overpay €200-500 per incident due to panic
- Missed maintenance: costs €1K+ in preventable damage
- "Peace of mind" = high emotional value

### Market
- Italy: 26M households, 72% owner-occupied
- Home services market: €50B+ in Italy
- TaskRabbit, Instapro exist but are marketplaces, NOT AI agents
- UK: Plentific ($100M+ raised) does property management with AI
- **ZERO Italian AI home management agent**

### Build: 4-5 Weeks
- Week 1: Home profile + maintenance calendar engine
- Week 2: Professional directory (scrape/partner with Instapro, PagineGialle)
- Week 3: LangGraph diagnosis + action workflow
- Week 4-5: Bill monitoring, dashboard, payment

### Revenue
- **€7.99/month** per household
- Upsell: premium €14.99/month (includes bill optimization + emergency priority)
- Affiliate: commissions from booked professionals (€10-30 per booking)

### Path to €1M
- 10,500 households × €7.99/month × 12 = **€1M**
- Or 5,500 × €14.99/month × 12 = **€1M**
- 26M Italian households → need 0.04% penetration

### Score: 41/50

---

## #5: AI AGENT THAT HANDLES YOUR REFUND / WARRANTY CLAIM

### The Problem
Bought something that's broken, wrong, or late:
- Product arrived damaged → need refund
- Appliance broke within warranty → need repair/replacement
- Amazon/online order never arrived → need claim
- Package delayed beyond guaranteed delivery → owed compensation
- Product doesn't match description → consumer right to return (14 days in EU)

**The process to get your money back is DESIGNED to make you give up:**
- Find receipt/order confirmation
- Contact customer service (wait on hold, email back and forth)
- Fill out forms, provide photos
- Follow up multiple times
- Escalate if ignored
- Eventually give up (which is what companies want)

### What the Agent Does

```
IssueNode → User describes problem:
    "My Samsung TV screen has a line after 6 months"
    ↓
DiagnoseNode → Agent determines:
    - Product type and age
    - Within warranty? (EU: 2 years minimum)
    - Under return window? (14 days for online purchases)
    - Known defect? (search for recalls/class actions)
    ↓
PrepareNode → Gather evidence:
    - Photo of defect (user uploads)
    - Receipt/order confirmation
    - Relevant law: Cod. Consumo art. 128-135 (2-year warranty)
    ↓
ActionNode →
    - Draft complaint email/letter citing exact consumer rights
    - Send to merchant customer service
    - If no response in 7 days: escalate via PEC
    - If still ignored: file complaint with AGCM or Altroconsumo
    ↓
TrackNode → Follow up until resolution:
    - Auto-send reminders
    - Escalation timeline
    - Resolution: refund/replacement/repair received
```

### Why People WILL Pay
- Average warranty claim value: €100-500
- People abandon €billions in valid claims per year
- Commission: 25% of recovered money → user pays nothing upfront
- Or flat: €9.99 per claim filed

### Market
- EU consumers lose **€11.5 billion/year** in unclaimed warranty rights
- AirHelp (flights only): €153.7M revenue
- Italy: 40M+ online shoppers, Cod. Consumo gives strong consumer rights
- **<30% of Italian consumers** ever exercise 2-year warranty rights

### Build: 3 Weeks
- Week 1: Issue diagnosis + legal right matching
- Week 2: Complaint generation + PEC sending
- Week 3: Tracking, follow-up automation, payment

### Path to €1M
- Flat fee: 100K claims × €9.99 = **€1M**
- Or commission: 20K claims × avg €200 recovered × 25% = **€1M**

### Score: 40/50

---

## FINAL RANKING

| Rank | Idea | Pain Level | Market Size | WTP | LangGraph Fit | Build Time | Score |
|------|------|-----------|------------|-----|--------------|-----------|-------|
| 1 | **Contract Scanner + Optimizer** | 9/10 | 60M Italians | 9/10 | 10/10 | 3-4 wks | **47/50** |
| 2 | **"The Annoying Call" Agent** | 10/10 | 60M adults | 9/10 | 10/10 | 4-5 wks | **44/50** |
| 3 | **Auto Job Application Agent** | 9/10 | 4.5M seekers | 8/10 | 9/10 | 3-4 wks | **43/50** |
| 4 | **Home Management Agent** | 7/10 | 26M households | 7/10 | 8/10 | 4-5 wks | **41/50** |
| 5 | **Refund/Warranty Agent** | 8/10 | 40M shoppers | 8/10 | 8/10 | 3 wks | **40/50** |

---

## MY PICK: #1 — CONTRACT SCANNER + OPTIMIZER

### Why this is THE best "small problem, huge market" play:

1. **EVERYONE has contracts they never read** — literally 100% of adults
2. **"Show the number" converts at 40%+** — "You're losing €1,247/year" is irresistible
3. **Proven model** — Billshark ($3.8M/yr), Trim (acquired for $50M+), Jerry ($233M raised)
4. **Italian gap** — Segugio/Facile compare NEW offers. NOBODY reads your EXISTING contracts
5. **Perfect LangGraph** — read → analyze → compare → recommend → act → track
6. **Multiple revenue models** — commission (25% of savings), flat fee (€29/action), subscription (€4.99/mo)
7. **Reuses DEDOTTO tech** — OCR (Tesseract), PDF parsing, document analysis
8. **PEC as Italian superpower** — cancel/switch via PEC = legally binding, automatable
9. **Retention** — monitor continuously, alert before renewals = ongoing value
10. **Expansion** — start with energy bills → add phone → insurance → bank → everything

### The Name: CONTROLLA.AI ("Check it")
"Controlla i tuoi contratti. Scopri quanto stai perdendo."
(Check your contracts. Find out how much you're losing.)

### First Week Action:
- Build OCR + GPT-4 contract reader (reuse DEDOTTO pipeline)
- Start with energy contracts ONLY (easiest, highest overpayment, ARERA data available)
- "Upload your bolletta, I'll tell you if you're overpaying in 30 seconds"
- Free scan → paid action

---

## Sources
- Billshark: $3.8M/yr revenue, 90% success rate, 40% commission (Crunchbase/ZoomInfo)
- Trim: acquired for ~$50M+ by OneMain Financial (TechCrunch)
- Jerry: $233M raised, 5M users (Crunchbase)
- SuperDial: $15M Series A for AI phone call agent (FierceHealthcare)
- Beside: $32M raised, AI receptionist, 20K customers (Fortune)
- AI voice market: $45B (AgentVoice)
- LazyApply: $250K+ MRR (IndieHackers)
- Switcho Italy: comparison but not contract reader (switcho.it)
- Segugio.it: public company, comparison not analysis (segugio.it)
- EU consumer warranty losses: €11.5B/year (EU Commission)
- Italy homeownership: 72% (Eurostat)
- Italian switching market: Facile.it $800M+ valuation
