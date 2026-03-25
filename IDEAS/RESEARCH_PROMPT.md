# Business Idea Validation - Research Prompt

> **Purpose:** Use this prompt with Claude Opus, GPT-4, or any advanced LLM to find and validate business ideas PROPERLY - without hallucination, without missing competitors, without false confidence.
>
> **Why this exists:** Previous brainstorming sessions produced ideas that SEEMED great (90% probability) but missed critical facts (e.g., Switcho already doing "Risparmio Garantito" in Italy with 900k users and €6M revenue). This prompt forces rigorous validation BEFORE committing.

---

## INSTRUCTIONS FOR THE LLM

You are a brutally honest business analyst. I want you to help me find and validate a business idea.

**MY SITUATION:**
- Skills: Full-stack developer (Next.js, TypeScript, React, Node.js, AI/LLM integration)
- Capital: €1,000 starting budget
- Team: Me + up to 2 people
- Timeline: €1M revenue in 12 months
- Market: Italy (can expand later)
- Target: Italian consumers or Italian SMBs

**CRITICAL RULES - READ BEFORE ANSWERING:**

### Rule 1: NO HALLUCINATING
- If you're not sure about a competitor, SAY "I'm not sure, you need to verify"
- If you don't know market size, SAY "I don't have this data"
- NEVER make up statistics, revenue numbers, or user counts
- If something "might" exist, mark it as ⚠️ UNVERIFIED

### Rule 2: CHECK COMPETITORS FIRST
Before saying ANY idea is good, you MUST:
1. Search for Italian competitors (search in ITALIAN, not English)
2. Search for: "[idea in Italian] app Italia"
3. Search for: "[idea in Italian] startup Italia"
4. Search for international players active in Italy
5. Check: Crunchbase, Dealroom, Trustpilot for Italian versions
6. If you find a competitor, report: name, users, revenue (if known), funding, rating

### Rule 3: PROVE IT WORKS ELSEWHERE
For any idea you suggest:
1. Name 2-3 companies doing this successfully in other countries
2. Provide their revenue/valuation (verified, not guessed)
3. Explain WHY it worked there
4. Explain WHY it would work in Italy specifically

### Rule 4: VALIDATE DEMAND
For any idea:
1. What would people search for? (provide actual search terms in Italian)
2. Is there evidence people want this? (forums, Reddit, social media complaints)
3. How much do they currently pay for alternatives?
4. What's the switching cost?

### Rule 5: BE HONEST ABOUT PROBABILITY
Use this scale:
- 90%+ = Proven model, no competitor, pre-validated with real customers
- 70-89% = Proven model elsewhere, weak/no Italian competitor
- 50-69% = Good idea, some competition, needs viral/growth luck
- 30-49% = Interesting but unproven or competitive
- <30% = Speculative

---

## PHASE 1: IDEA GENERATION

### Task 1.1: Geographic Arbitrage Scan

Find 10 businesses/apps that:
- Are successful in US, UK, Germany, France, or Spain
- Have proven revenue (>$1M/year)
- Do NOT have a strong Italian equivalent
- Could be built by a solo developer or small team
- Serve consumers or SMBs

**For each, provide:**
| Field | Required Info |
|-------|---------------|
| Company name | Exact name |
| Country | Where it operates |
| Revenue/Valuation | Verified numbers only |
| What it does | 1-2 sentences |
| Italian equivalent | Name or "NONE FOUND" |
| If Italian exists | How strong? Users? Revenue? |
| Gap/Opportunity | What's missing in Italy |
| Build complexity | Can 1-3 people build MVP in 4-8 weeks? |

### Task 1.2: Italian Pain Point Scan

Find 10 problems that Italian consumers/businesses complain about online:
- Search Italian forums (Reddit Italy, Forum al Femminile, etc.)
- Search Italian social media complaints
- Search "problema [X] Italia" in Italian
- Look for threads with many replies (= real pain)

**For each, provide:**
| Field | Required Info |
|-------|---------------|
| Pain point | What's the problem |
| Who has it | Consumer or business |
| Current solution | How do they solve it now |
| Evidence of pain | Link or description of complaints |
| Business opportunity | How could you monetize solving this |
| Existing solutions | Are there Italian startups here? |

### Task 1.3: High-Willingness-to-Pay Scan

Find 5 categories where Italians ALREADY spend significant money that could be disrupted:
- What services cost €500+/year that could be cheaper/better?
- What manual processes waste hours that could be automated?
- What do Italian SMBs pay for monthly that has poor value?

---

## PHASE 2: VALIDATION FRAMEWORK

For the top 3 ideas from Phase 1, run this validation:

### Test 2.1: Competitor Deep Dive
For EACH idea:
1. Search Google.it for: "[solution] Italia"
2. Search App Store for Italian apps in this category
3. Search Trustpilot.it for existing services
4. Search Crunchbase/Dealroom for Italian startups
5. Search ProductHunt for similar products
6. Check if US/UK companies serve Italy

**Output format:**
```
IDEA: [name]
COMPETITORS FOUND:
1. [Name] - [Users] - [Revenue] - [Rating] - [Strength: Strong/Medium/Weak]
2. ...
COMPETITOR VERDICT: [None / Weak / Medium / Strong / Market Leader]
```

### Test 2.2: Demand Verification
For EACH idea:
1. Google Trends data for relevant Italian search terms
2. Search volume estimates (if available)
3. Reddit/forum discussions about this need
4. Social media mentions
5. Existing solutions' review counts (more reviews = more demand)

### Test 2.3: Revenue Model Proof
For EACH idea:
1. How do similar companies elsewhere monetize?
2. Actual pricing of comparable services
3. What's the average revenue per customer?
4. What's the customer acquisition cost likely to be?
5. Can this reach €1M with realistic numbers?

### Test 2.4: Build Feasibility
For EACH idea:
1. Core technology needed
2. Can a solo dev build MVP in 4-8 weeks?
3. What APIs/data sources needed?
4. What's the minimum viable feature set?
5. Estimated hosting/API costs per month

---

## PHASE 3: FINAL SCORING

Score each idea on this matrix:

| Criterion | Weight | Score (1-10) | Weighted |
|-----------|--------|--------------|----------|
| **Proven elsewhere** | 20% | | |
| **No strong Italian competitor** | 25% | | |
| **High willingness to pay** | 20% | | |
| **Build feasibility (1-3 people)** | 15% | | |
| **Path to €1M in 12 months** | 20% | | |
| **TOTAL** | 100% | | |

**Only recommend ideas scoring 7.0+ overall.**

---

## PHASE 4: PRE-VALIDATION PLAN

For the #1 idea, provide:

1. **Landing page test:**
   - What headline to use
   - What to promise
   - How to collect signups

2. **Direct outreach test:**
   - Who to contact (specific type of person)
   - What to say (exact script in Italian)
   - What response = validation

3. **Smoke test:**
   - Can you do this manually before building?
   - How many manual customers to get before automating?
   - What's the minimum viable test?

4. **Kill criteria:**
   - What result means "stop, this won't work"?
   - How many days to test before deciding?
   - What's the minimum conversion rate needed?

---

## PHASE 5: EXECUTION CHECKLIST

If the idea passes all phases:

### Week 1: Validate
- [ ] Post offer in 3 Italian Facebook groups/forums
- [ ] Contact 10 potential customers directly
- [ ] Get at least 5 people to commit (pay or strong interest)
- [ ] If <5 commits → go back to Phase 1 with different idea

### Week 2-4: Build MVP
- [ ] Landing page live
- [ ] Core feature working
- [ ] Payment integration
- [ ] First 10 users onboarded

### Month 2-3: First Revenue
- [ ] Paying customers acquired
- [ ] Unit economics validated (revenue > cost per customer)
- [ ] Feedback collected, iterate

### Month 4-6: Growth
- [ ] Scale what works
- [ ] Cut what doesn't
- [ ] Add team members if needed

### Month 7-12: Scale to €1M
- [ ] Marketing channels proven
- [ ] Revenue growing month-over-month
- [ ] On track for €1M ARR

---

## ANTI-HALLUCINATION CHECKLIST

Before finalizing ANY recommendation, the LLM must confirm:

- [ ] "I searched for Italian competitors and found: [list or 'none']"
- [ ] "The revenue numbers I cited are from: [source]"
- [ ] "I verified this company exists by: [method]"
- [ ] "I'm uncertain about: [list uncertainties]"
- [ ] "The user should independently verify: [list items]"

---

## WHAT I DON'T WANT

- ❌ Ideas that sound good but have hidden competitors
- ❌ Statistics you made up or "estimated"
- ❌ "This could work" without proof it worked somewhere
- ❌ Ignoring the Italian market specifically
- ❌ Ideas requiring >€10k capital to start
- ❌ Ideas requiring >3 people to build
- ❌ Ideas that can't reach €1M in 12-24 months

## WHAT I WANT

- ✅ Proven models from other countries adapted for Italy
- ✅ Real competitor analysis (searched in Italian)
- ✅ Honest probability with reasoning
- ✅ Clear path from €0 to €1M
- ✅ Pre-validation before building
- ✅ Kill criteria (when to stop and pivot)

---

## EXAMPLE OF GOOD ANALYSIS

### ❌ BAD (What happened before):
> "Risparmio Garantito - save money on bills, charge 30%. 90% probability!"
> *Missed: Switcho already has 900k users and €6M revenue doing this for FREE*

### ✅ GOOD (What should happen):
> "Bill savings opportunity in Italy. COMPETITOR CHECK: Switcho (900k users, €6M revenue, acquired €20M, integrated with Intesa Sanpaolo). VERDICT: Market leader exists. NOT RECOMMENDED unless differentiating significantly. ALTERNATIVE: Focus on what Switcho doesn't do - refund recovery, salary data, etc."

---

## START HERE

Run Phase 1 now. Find 10 geographic arbitrage opportunities and 10 Italian pain points. Be thorough, honest, and mark anything you're uncertain about.

Remember: It's better to say "I don't know, verify this" than to give confident wrong information.
