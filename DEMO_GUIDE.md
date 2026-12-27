# ET Money Mentor 15-Minute Demo Guide

Live URL: https://et-money-mentor-web.vercel.app  
Architecture: Next.js 14 (App Router) + FastAPI + LangChain `ChatGroq` (`openai/gpt-oss-120b`), deployed via Vercel Services (Beta on all plans).

---

## Fast Demo Flow (Zero Signup, 1-Click Presets)

Every multi-step calculator now ships with **Demo Presets** at the top so a reviewer can fill realistic Indian financial profiles in one click and either step through the wizard or click **Run Analysis Now ->**.

1. **AI Money Mentor** (`/mentor`, ~2 min):
   - Click a suggested prompt pill (for example: *"Should I choose old or new tax regime?"*).
   - Shows live Groq `openai/gpt-oss-120b` inference over `POST /api/mentor/chat`.
2. **Money Health Score** (`/health-score`, ~3 min):
   - Click **Early-Career Eng (₹11.4L)** -> **Run Analysis Now ->** (6-dimension radar chart + grade + top 3 priorities).
   - Compare with **Mid-Career Family (₹28.8L)**.
3. **Tax Wizard** (`/tax-wizard`, ~3 min):
   - Click **₹25L Metro + Full Deductions** to show Old Regime savings.
   - Click **₹18L Clean CTC (Low Deductions)** to show New Regime winning cleanly.
4. **MF Portfolio X-Ray** (`/portfolio-xray`, ~3 min):
   - Click **High-Overlap Regular Plans** -> **Run X-Ray Now** to trigger overlap risk detection, expense drag, and `SWITCH` recommendations.
   - Compare with **5-Fund Direct Growth Sample**.
5. **FIRE Path Planner** (`/fire-planner`) & **Couple's Money Planner** (`/couple-planner`, ~3 min):
   - Click **Aggressive Tech FIRE** or **Aarav & Meera (₹25.8L/yr)** (pre-loads joint goals + HRA split).
6. **SIP Calculator** (`/sip-calculator`, ~1 min):
   - Instant client-side sliders + Conservative / Moderate / Aggressive / FIRE presets.

---

## Engineering Q&A Talking Points

- **Why configurable `GROQ_MODEL` env var?**  
  When Groq retired `llama-3.3-70b-versatile`, switching to `os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")` kept model upgrades zero-downtime via Vercel env config.
- **How are structured JSON responses guaranteed from the LLM?**  
  Each FastAPI endpoint validates inputs with Pydantic, enforces a strict JSON schema inside its domain-specific system prompt, strips markdown code fences before `json.loads`, and propagates structured HTTP errors if parsing fails.
- **Why Vercel Services?**  
  Both Next.js 14 (`frontend`) and FastAPI (`backend`) ship atomically under one origin (`/api/*` -> FastAPI, `/*` -> Next.js), eliminating cross-origin CORS preflights in production.

## Honest Caveats

- Provides general financial education only; not a SEBI-registered investment adviser.
- No user accounts or database persistence; calculations run statelessly on demand.
