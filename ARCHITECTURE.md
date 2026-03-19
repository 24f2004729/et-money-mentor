# ET Money Mentor — System Architecture Document
**ET AI Hackathon 2026 | Problem Statement 9: AI Money Mentor**
Team: PCCoE | Stack: FastAPI + LangChain + Next.js + Claude AI

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER                                    │
│                   Next.js 14 + TypeScript + Tailwind                    │
│                                                                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │   Money    │  │   FIRE     │  │    Tax     │  │   AI Mentor      │  │
│  │  Health    │  │  Planner   │  │   Wizard   │  │   Chat (SSE)     │  │
│  │  Score     │  │  (Goals)   │  │   FY26     │  │   + History      │  │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  └────────┬─────────┘  │
│        └───────────────┴──────────────┴──────────────────┘            │
│                              fetch() / JSON                            │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTP REST
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          API GATEWAY LAYER                               │
│                     FastAPI (Python 3.11 + Uvicorn)                     │
│                                                                          │
│   POST /api/health-score    POST /api/fire-planner                      │
│   POST /api/portfolio-xray  POST /api/tax-wizard                        │
│   POST /api/mentor/chat                                                  │
│                                                                          │
│   ┌─────────────────────────────────────────────────────────────────┐  │
│   │              Pydantic v2 Input Validation Layer                  │  │
│   │  HealthScoreInput | FIREInput | TaxInput | ChatInput             │  │
│   └─────────────────────────┬───────────────────────────────────────┘  │
└─────────────────────────────┼───────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         AGENT ORCHESTRATION LAYER                        │
│                          LangChain 0.3 Core                             │
│                                                                          │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌──────────────────┐    │
│  │  Agent 1  │  │  Agent 2  │  │  Agent 3  │  │    Agent 5       │    │
│  │  Health   │  │   FIRE    │  │    Tax    │  │  Conversational  │    │
│  │  Scorer   │  │  Planner  │  │  Wizard   │  │  Mentor (multi-  │    │
│  │           │  │           │  │           │  │  turn + history) │    │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └────────┬─────────┘    │
│        │              │              │                  │               │
│        └──────────────┴──────────────┴──────────────────┘               │
│                              │                                           │
│   Each agent:                │                                           │
│   1. Formats domain prompt   │                                           │
│   2. Injects user data       │                                           │
│   3. Calls LLM (async)       │                                           │
│   4. Parses JSON response    │                                           │
│   5. Returns structured data │                                           │
└─────────────────────────────┼───────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           LLM LAYER                                      │
│                  Anthropic Claude Sonnet (claude-sonnet-4-20250514)      │
│                        via LangChain ChatAnthropic                       │
│                                                                          │
│  • Max tokens: 2048 per agent call                                       │
│  • Async ainvoke() — non-blocking per request                           │
│  • Structured JSON output enforced via prompt engineering               │
│  • No output parsers — clean_json() strips markdown fences              │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Agent Design Details

### Agent 1 — Money Health Score
**Input:** Age, income, expenses, insurance status, investments, debt, tax details
**Processing:**
- Computes savings rate, EMI/income ratio
- Formats Indian-context prompt with benchmarks
- Requests 6-dimension JSON with scores 0–100

**Output:**
```json
{
  "overall_score": 52,
  "grade": "C+",
  "dimensions": {
    "emergency_preparedness": { "score": 20, "status": "critical", "action": "..." },
    ...
  },
  "top_3_priorities": [...],
  "summary": "..."
}
```

### Agent 2 — FIRE Path Planner
**Input:** Age, income/expenses, retirement target, goals, risk profile
**Processing:**
- Inflation-adjusts all goals at 6% p.a.
- Calculates corpus using 4% safe withdrawal rate
- Computes equity returns based on risk profile (8/10/12%)
- Builds milestone timeline and SIP ladder

**Key calculations:**
- FIRE corpus = annual_expenses × 25 (inflation-adjusted)
- Goal SIP = FV / [(r/n) × ((1 + r/n)^n - 1) / (r/n)]
- Current trajectory = PV × (1 + r)^n + PMT × [((1+r)^n - 1) / r]

### Agent 3 — MF Portfolio X-Ray
**Input:** Raw CAMS/KFintech statement text, risk profile
**Processing:**
- Parses fund names, invested amounts, current values
- Identifies category overlap and concentration risk
- Estimates expense ratio drag
- Generates BUY/SELL/SWITCH/HOLD recommendations

### Agent 4 — Tax Wizard
**Input:** Full salary structure, all claimed deductions
**Processing:**
- Old regime: HRA exemption + standard deduction + all 80x deductions
- New regime: Flat ₹75,000 standard deduction, revised FY26 slabs
- Identifies headroom in 80C (₹1.5L), 80CCD(1B) (₹50K), 80D
- Ranks instruments by post-tax return for this user's tax bracket

**FY 2025-26 Slabs used:**
```
New Regime:                    Old Regime:
0 – 4L:     0%                0 – 2.5L:   0%
4 – 8L:     5%                2.5 – 5L:   5%
8 – 12L:   10%                5 – 10L:   20%
12 – 16L:  15%                >10L:      30%
16 – 20L:  20%
20 – 24L:  25%
>24L:      30%
```

### Agent 5 — AI Money Mentor (Multi-turn)
**Input:** Message + conversation history (last 8 turns) + user context
**Processing:**
- System prompt with full Indian finance domain knowledge
- Conversation history injected as LangChain message list
- Context-aware personalisation if user has completed other tools

---

## 3. Data Flow — Health Score Example

```
User fills form (Step 1–4)
         │
         ▼
Frontend validates & sends POST /api/health-score
         │
         ▼
Pydantic validates HealthScoreInput
         │
         ▼
agent_health_score() formats prompt with:
  - savings rate calculation
  - EMI/income ratio
  - Indian benchmark context
         │
         ▼
ChatAnthropic.ainvoke([HumanMessage(prompt)])
         │
         ▼
Claude returns structured JSON
         │
         ▼
clean_json() strips any markdown fences
         │
         ▼
{"success": true, "data": {...}} returned to frontend
         │
         ▼
Frontend renders radar chart + dimension cards + priorities
```

---

## 4. Error Handling

| Layer | Error Type | Handling |
|---|---|---|
| Frontend | Network error | Shows inline error message, retry available |
| FastAPI | Validation error | Pydantic returns 422 with field errors |
| FastAPI | LLM error | 500 with message propagated to frontend |
| Agent | JSON parse error | Raises ValueError, caught by HTTPException |
| LLM | Rate limit | Standard Anthropic retry via LangChain |

---

## 5. Security & Compliance

- API key stored in `.env`, never exposed to frontend
- CORS restricted to localhost:3000 in development
- No PII stored — all data is ephemeral per request
- No logging of financial data
- Disclaimer on all financial output (not a SEBI-RIA)

---

## 6. Scalability Path

| Component | Current | Production |
|---|---|---|
| Backend | Single Uvicorn process | Gunicorn workers + container |
| Frontend | Next.js dev | Vercel Edge Network |
| LLM calls | Async per request | LangChain caching + rate limiting |
| Auth | None (hackathon) | JWT + ET SSO integration |
| Storage | None | PostgreSQL for conversation history |
| Analytics | None | Mixpanel / ET internal analytics |

---

## 7. Impact Model

**Target market:** 14Cr+ demat account holders in India
**Immediate TAM via ET:** 5M daily active users on ET Markets

| Metric | Number | Logic |
|---|---|---|
| Users with tax savings gap | 2.5M | 50% of ET users under-utilise deductions |
| Avg. additional tax saving | ₹12,000/yr | Unused 80C + NPS headroom for ₹10L CTC |
| **Aggregate user savings** | **₹3,000 Cr/yr** | 2.5M × ₹12,000 |
| CFP cost avoided per user | ₹25,000/yr | Standard SEBI-RIA annual fee |
| Time saved per user | 4 hrs/session | vs. in-person CFP engagement |
| **ET engagement uplift** | **+18 min/session** | Based on similar finance tool benchmarks |

---

*ET AI Hackathon 2026 — Problem Statement 9*
*Stack: Python 3.11 · FastAPI · LangChain · Anthropic Claude · Next.js 14 · TypeScript · Tailwind CSS*
