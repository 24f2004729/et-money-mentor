# 🏦 ET Money Mentor

[![Live on Vercel](https://img.shields.io/badge/Vercel-Live%20Demo-black?style=flat&logo=vercel&logoColor=white)](https://et-money-mentor-web.vercel.app)

> **Live Demo:** [https://et-money-mentor-web.vercel.app](https://et-money-mentor-web.vercel.app) (Next.js 14 frontend + FastAPI backend deployed via Vercel Services (Beta); live with Groq `openai/gpt-oss-120b`). Every wizard includes **1-click Demo Presets** — see [DEMO_GUIDE.md](DEMO_GUIDE.md).
**AI-powered personal finance mentor for every Indian — PS9 submission for ET AI Hackathon 2026**

> 95% of Indians have no financial plan. Advisors charge ₹25,000+/yr. ET Money Mentor changes that.

---

## 🎯 Problem & Solution

| Problem | Our Solution |
|---|---|
| 95% Indians lack a financial plan | Conversational AI that builds one in minutes |
| CFPs cost ₹25,000+/year | Free, always-on AI mentor |
| Old/New tax regime confusion | Instant regime comparison with your actual numbers |
| FIRE feels complex | Month-by-month roadmap with SIP amounts |
| Mutual fund portfolios are opaque | Upload CAMS statement → instant X-Ray |

---

## ✨ Features

| Feature | Description |
|---|---|
| 💊 **Money Health Score** | 6-dimension wellness score (emergency fund, insurance, investments, debt, tax, retirement) with personalised radar chart |
| 🔥 **FIRE Path Planner** | Input age + goals → get FIRE corpus needed, monthly SIP, asset allocation, year-by-year milestones |
| 🧾 **Tax Wizard** | Old vs New regime with your numbers, missed deductions finder, ranked tax-saving instruments for FY 2025-26 |
| 🤖 **AI Money Mentor** | 24×7 conversational advisor powered by Groq (gpt-oss-120b) — India-specific, gives actual numbers |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
│  Next.js 14 + TypeScript + Tailwind CSS                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │ Health   │ │  FIRE    │ │  Tax     │ │  AI Mentor       │  │
│  │ Score    │ │ Planner  │ │ Wizard   │ │  Chat UI         │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP/JSON  (fetch API)
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FastAPI Backend (Python)                       │
│                                                                   │
│  POST /api/health-score   →  Agent 1: Money Health Score         │
│  POST /api/fire-planner   →  Agent 2: FIRE Path Planner          │
│  POST /api/portfolio-xray →  Agent 3: MF Portfolio X-Ray        │
│  POST /api/tax-wizard     →  Agent 4: Tax Wizard                 │
│  POST /api/mentor/chat    →  Agent 5: Conversational Mentor      │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  LangChain  ─────────────────────────────────────────    │   │
│  │  • ChatGroq (openai/gpt-oss-120b)                  │   │
│  │  • Structured JSON prompts per domain                    │   │
│  │  • Async ainvoke for non-blocking requests               │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────────┘
                         │ API calls
                         ▼
                ┌─────────────────┐
                │    Groq API     │
                │ gpt-oss-120b   │
                └─────────────────┘
```

### Agent Design

Each agent follows the same pattern:
1. **Input validation** via Pydantic schema
2. **Domain-specific system prompt** with Indian financial context
3. **Structured JSON output** requested in prompt (no output parsers needed)
4. **JSON cleaning** to handle markdown fences
5. **Error propagation** via FastAPI HTTPException

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Groq API key (free tier at https://console.groq.com)

### 1. Clone the repo
```bash
git clone https://github.com/24f2004729/et-money-mentor.git
cd et-money-mentor
```

### 2. Backend setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set your API key
cp .env.example .env
# Edit .env and add your GROQ_API_KEY

# Start the server
uvicorn main:app --reload --port 8000
```
Backend runs at: http://localhost:8000

### 3. Frontend setup
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```
Frontend runs at: http://localhost:3000

### 4. Open the app
Visit http://localhost:3000 and start exploring!

---

## 📁 Project Structure

```
et-money-mentor/
├── backend/
│   ├── main.py              # FastAPI app + all 5 LangChain agents
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with Navbar
│   │   ├── page.tsx         # Landing / feature hub
│   │   ├── health-score/    # Money Health Score feature
│   │   ├── fire-planner/    # FIRE Path Planner feature
│   │   ├── tax-wizard/      # Tax Wizard feature
│   │   └── mentor/          # AI Chat Mentor
│   ├── components/
│   │   └── Navbar.tsx
│   ├── lib/
│   │   └── api.ts           # API client + formatters
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

## 📡 API Reference

### POST /api/health-score
```json
{
  "age": 28,
  "monthly_income": 80000,
  "monthly_expenses": 45000,
  "emergency_fund_months": 2,
  "has_term_insurance": false,
  "has_health_insurance": false,
  "health_cover_lakhs": 0,
  "total_investments": 150000,
  "investment_types": ["equity", "fd"],
  "total_debt": 0,
  "emi_amount": 0,
  "tax_regime": "new",
  "tax_saving_investments": 0,
  "has_retirement_plan": false
}
```

### POST /api/fire-planner
```json
{
  "age": 28,
  "monthly_income": 80000,
  "monthly_expenses": 45000,
  "current_savings": 500000,
  "target_retirement_age": 50,
  "life_expectancy": 85,
  "risk_profile": "moderate",
  "goals": [
    {"name": "Child Education", "amount": 5000000, "years": 15}
  ]
}
```

### POST /api/tax-wizard
```json
{
  "basic_salary": 600000,
  "hra": 300000,
  "special_allowance": 400000,
  "other_allowances": 100000,
  "rent_paid": 240000,
  "city_type": "metro",
  "section_80c": 50000,
  "section_80d": 0,
  "nps_80ccd": 0,
  "home_loan_interest": 0,
  "other_deductions": 0
}
```

### POST /api/mentor/chat
```json
{
  "message": "Should I prepay my home loan or invest in SIPs?",
  "history": [],
  "context": {}
}
```

---

## 💡 Impact Model

| Metric | Estimate | Assumption |
|---|---|---|
| Target users (ET DAU) | 5M | ET Markets has ~50M MAU, 10% engage with finance tools |
| Users without a plan | 4.75M | 95% baseline |
| Avg. tax saving per user | ₹12,000/yr | Based on unused 80C + NPS headroom for ₹10L income |
| Aggregate tax savings | ₹570Cr/yr | 475K users × ₹12,000 |
| Time saved vs. human CFP | 4 hrs/user | 30-min session vs. 4-hour CFP engagement |
| CFP cost avoided | ₹25,000/user/yr | Standard SEBI-RIA fee |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Python 3.11, FastAPI, Uvicorn |
| AI / LLM | LangChain, Groq (gpt-oss-120b) |
| Deployment | Vercel Services (Next.js frontend + FastAPI backend) |

---

## 🎥 Demo Script (3 minutes)

1. **[0:00–0:20]** Open landing page. Explain the problem — 95% of Indians, ₹25K CFP cost.
2. **[0:20–0:55]** Money Health Score — fill in sample data for a 28-year-old earning ₹80K/mo with 2 months emergency fund, no term insurance, ₹1.5L in FD. Show score of ~42/100 with critical insurance and emergency fund gaps.
3. **[0:55–1:30]** FIRE Planner — same person, retirement at 50, add "Child's education ₹50L in 15 years". Show FIRE corpus needed, monthly SIP breakdown, milestone timeline.
4. **[1:30–2:05]** Tax Wizard — CTC ₹14L, only ₹50K in 80C invested. Show ₹1L+ missed tax saving by not maxing NPS and 80C.
5. **[2:05–2:45]** AI Mentor — ask "Should I prepay my home loan or invest in SIP?" Show personalized, numbered, India-specific answer.
6. **[2:45–3:00]** Close with impact slide.

---

## ⚠️ Disclaimer

ET Money Mentor provides general financial information for educational purposes. It is not a SEBI Registered Investment Adviser. For personalised advice on large financial decisions, consult a qualified SEBI-RIA.

---

*Built for ET AI Hackathon 2026 · Problem Statement 9: AI Money Mentor*
