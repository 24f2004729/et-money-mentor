"""
ET Money Mentor - Backend API
FastAPI + LangChain + Groq (Llama 3.3 70B)
"""

import os, json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage

load_dotenv()

app = FastAPI(title="ET Money Mentor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────────────────────
# LLM INIT  (Groq — FREE tier, no credit card)
# Get free key at: https://console.groq.com
# ─────────────────────────────────────────────────────────────
import re

_llm_instance = None
_json_llm_instance = None


def get_llm() -> ChatGroq:
    """Lazily initialize Groq LLM for conversational responses."""
    global _llm_instance
    if _llm_instance is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise HTTPException(
                status_code=503,
                detail="GROQ_API_KEY is not configured in the deployment environment.",
            )
        model_name = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        kwargs = {
            "model": model_name,
            "api_key": api_key,
            "max_tokens": 2048,
            "temperature": 0.3,
        }
        if "gpt-oss" in model_name:
            kwargs["reasoning_effort"] = "low"
        _llm_instance = ChatGroq(**kwargs)
    return _llm_instance


def get_json_llm() -> ChatGroq:
    """Lazily initialize Groq LLM tuned for complete structured JSON output."""
    global _json_llm_instance
    if _json_llm_instance is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise HTTPException(
                status_code=503,
                detail="GROQ_API_KEY is not configured in the deployment environment.",
            )
        model_name = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        kwargs = {
            "model": model_name,
            "api_key": api_key,
            "max_tokens": 4096,
            "temperature": 0.1,
            "model_kwargs": {"response_format": {"type": "json_object"}},
        }
        if "gpt-oss" in model_name:
            kwargs["reasoning_effort"] = "low"
        _json_llm_instance = ChatGroq(**kwargs)
    return _json_llm_instance


def clean_json(text: str) -> dict:
    """Extract and parse JSON robustly even if wrapped in prose or markdown fences."""
    if not text or not text.strip():
        raise HTTPException(
            status_code=502,
            detail="LLM returned an empty response. Please retry.",
        )
    cleaned = text.strip()
    if cleaned.startswith("```"):
        parts = cleaned.split("```")
        if len(parts) >= 2:
            cleaned = parts[1].strip()
            if cleaned.lower().startswith("json"):
                cleaned = cleaned[4:].strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{[\s\S]*\}", cleaned)
        if match:
            return json.loads(match.group(0))
        raise


# ─────────────────────────────────────────────────────────────
# PYDANTIC SCHEMAS
# ─────────────────────────────────────────────────────────────

class HealthScoreInput(BaseModel):
    age: int
    monthly_income: float
    monthly_expenses: float
    emergency_fund_months: float
    has_term_insurance: bool
    term_cover_lakhs: Optional[float] = 0
    has_health_insurance: bool
    health_cover_lakhs: Optional[float] = 0
    total_investments: float
    investment_types: List[str]  # ["equity","debt","gold","real_estate"]
    total_debt: float
    emi_amount: float
    tax_regime: str               # "old" | "new"
    tax_saving_investments: float
    has_retirement_plan: bool
    retirement_corpus: Optional[float] = 0


class FIREInput(BaseModel):
    age: int
    monthly_income: float
    monthly_expenses: float
    current_savings: float
    target_retirement_age: int
    life_expectancy: int
    goals: List[dict]             # [{"name":"...", "amount":..., "years":...}]
    risk_profile: str             # "conservative"|"moderate"|"aggressive"


class PortfolioInput(BaseModel):
    cams_text: str
    risk_profile: Optional[str] = "moderate"


class TaxInput(BaseModel):
    basic_salary: float
    hra: float
    special_allowance: float
    other_allowances: float
    rent_paid: Optional[float] = 0
    city_type: str                # "metro"|"non_metro"
    section_80c: Optional[float] = 0
    section_80d: Optional[float] = 0
    nps_80ccd: Optional[float] = 0
    home_loan_interest: Optional[float] = 0
    other_deductions: Optional[float] = 0


class ChatInput(BaseModel):
    message: str
    context: Optional[dict] = {}
    history: Optional[List[dict]] = []   # [{"role":"user|assistant","content":"..."}]


# ─────────────────────────────────────────────────────────────
# AGENT 1 — MONEY HEALTH SCORE
# ─────────────────────────────────────────────────────────────

HEALTH_SCORE_PROMPT = """You are India's top financial wellness expert. Score this user's financial health across 6 dimensions.

USER FINANCIAL DATA:
- Age: {age}
- Monthly Income: ₹{income:,.0f}
- Monthly Expenses: ₹{expenses:,.0f}
- Savings Rate: {savings_rate:.1f}%
- Emergency Fund: {ef_months} months of expenses
- Term Insurance: {term_info}
- Health Insurance: {health_info}
- Total Investments: ₹{investments:,.0f}
- Investment Types: {inv_types}
- Total Debt: ₹{debt:,.0f} | EMI: ₹{emi:,.0f}/month (EMI/Income ratio: {emi_ratio:.1f}%)
- Tax Regime: {tax_regime} | 80C/Tax-saving: ₹{tax_saving:,.0f}
- Retirement Plan: {retirement}

Score each dimension 0–100 using Indian personal finance benchmarks:
1. Emergency Preparedness: 6+ months = 100, <1 month = 0
2. Insurance Coverage: term ≥15x annual income + health ≥5L = 100
3. Investment Diversification: balanced equity/debt/gold for age = 100
4. Debt Health: EMI <30% income and low total debt = 100
5. Tax Efficiency: maximising available deductions = 100
6. Retirement Readiness: on track for 25x annual expenses corpus = 100

Return ONLY valid JSON, no prose, no markdown fences:
{{
  "overall_score": <0-100>,
  "grade": "<A+/A/B+/B/C+/C/D>",
  "dimensions": {{
    "emergency_preparedness": {{"score":<0-100>,"status":"<critical|needs_work|good|excellent>","insight":"<2 sentences specific to their numbers>","action":"<one concrete next step>"}},
    "insurance_coverage":     {{"score":<0-100>,"status":"<critical|needs_work|good|excellent>","insight":"<2 sentences>","action":"<one concrete next step>"}},
    "investment_diversification": {{"score":<0-100>,"status":"<critical|needs_work|good|excellent>","insight":"<2 sentences>","action":"<one concrete next step>"}},
    "debt_health":            {{"score":<0-100>,"status":"<critical|needs_work|good|excellent>","insight":"<2 sentences>","action":"<one concrete next step>"}},
    "tax_efficiency":         {{"score":<0-100>,"status":"<critical|needs_work|good|excellent>","insight":"<2 sentences>","action":"<one concrete next step>"}},
    "retirement_readiness":   {{"score":<0-100>,"status":"<critical|needs_work|good|excellent>","insight":"<2 sentences>","action":"<one concrete next step>"}}
  }},
  "top_3_priorities": ["<priority 1>","<priority 2>","<priority 3>"],
  "summary": "<4 sentences overall assessment with specific rupee figures>"
}}"""


async def agent_health_score(d: HealthScoreInput) -> dict:
    savings = d.monthly_income - d.monthly_expenses
    prompt = HEALTH_SCORE_PROMPT.format(
        age=d.age,
        income=d.monthly_income,
        expenses=d.monthly_expenses,
        savings_rate=(savings / d.monthly_income * 100) if d.monthly_income else 0,
        ef_months=d.emergency_fund_months,
        term_info=f"Yes – ₹{d.term_cover_lakhs}L cover" if d.has_term_insurance else "No",
        health_info=f"Yes – ₹{d.health_cover_lakhs}L cover" if d.has_health_insurance else "No",
        investments=d.total_investments,
        inv_types=", ".join(d.investment_types) if d.investment_types else "None",
        debt=d.total_debt,
        emi=d.emi_amount,
        emi_ratio=(d.emi_amount / d.monthly_income * 100) if d.monthly_income else 0,
        tax_regime=d.tax_regime.upper(),
        tax_saving=d.tax_saving_investments,
        retirement="Yes" if d.has_retirement_plan else "No",
    )
    resp = await get_json_llm().ainvoke([HumanMessage(content=prompt)])
    return clean_json(resp.content)


# ─────────────────────────────────────────────────────────────
# AGENT 2 — FIRE PATH PLANNER
# ─────────────────────────────────────────────────────────────

FIRE_PROMPT = """You are India's leading FIRE (Financial Independence, Retire Early) planning expert.

USER PROFILE:
- Age: {age} | Target Retirement: {retire_age} ({years_left} years away)
- Life Expectancy: {life_exp}
- Monthly Income: ₹{income:,.0f} | Expenses: ₹{expenses:,.0f} | Savings: ₹{savings:,.0f}/month
- Current Portfolio: ₹{corpus:,.0f}
- Risk Profile: {risk}

LIFE GOALS:
{goals}

ASSUMPTIONS (Indian context):
- Inflation: 6% p.a.
- Equity returns: 12% (aggressive), 10% (moderate), 8% (conservative)
- Debt returns: 7%
- 4% safe withdrawal rate for retirement corpus

Calculate everything with these assumptions. Return ONLY valid JSON:
{{
  "fire_corpus_needed": <inflation-adjusted number>,
  "current_trajectory_corpus": <corpus at retirement with current savings rate>,
  "monthly_sip_needed": <total monthly SIP to hit FIRE>,
  "surplus_or_gap": <positive=surplus, negative=shortfall>,
  "fire_achievable": <true|false>,
  "goals_analysis": [
    {{
      "name":"<goal>",
      "target_today":  <amount today>,
      "inflation_adjusted": <future value>,
      "years_away": <n>,
      "monthly_sip": <needed>,
      "fund_category": "<ELSS|Flexi-Cap|Index|Debt|Hybrid>",
      "rationale": "<why this fund type>"
    }}
  ],
  "asset_allocation": {{
    "equity": <pct>,
    "debt":   <pct>,
    "gold":   <pct>,
    "equity_split": {{"large_cap":<pct>,"mid_cap":<pct>,"small_cap":<pct>}},
    "suggested_funds": ["<category 1>","<category 2>","<category 3>"],
    "rebalance_trigger": "<annual or when allocation drifts >5%>"
  }},
  "milestones": [
    {{"year_from_now":1,"age":<age+1>,"target_corpus":<amount>,"action":"<what to do this year>"}},
    {{"year_from_now":3,"age":<age+3>,"target_corpus":<amount>,"action":"<...>"}},
    {{"year_from_now":5,"age":<age+5>,"target_corpus":<amount>,"action":"<...>"}},
    {{"year_from_now":10,"age":<age+10>,"target_corpus":<amount>,"action":"<...>"}},
    {{"year_from_now":{years_left},"age":{retire_age},"target_corpus":<fire_corpus>,"action":"Retire!"}}
  ],
  "insurance_gaps": {{
    "term_needed_lakhs": <amount>,
    "health_needed_lakhs": <amount>,
    "reasoning": "<why these amounts>"
  }},
  "tax_moves": ["<move 1>","<move 2>","<move 3>"],
  "summary": "<5 sentences: personalised FIRE roadmap with key rupee figures>"
}}"""


async def agent_fire_planner(d: FIREInput) -> dict:
    years_left = d.target_retirement_age - d.age
    goals_str = "\n".join(
        f"  • {g['name']}: ₹{float(g['amount']):,.0f} in {g['years']} years"
        for g in d.goals
    )
    prompt = FIRE_PROMPT.format(
        age=d.age,
        retire_age=d.target_retirement_age,
        years_left=years_left,
        life_exp=d.life_expectancy,
        income=d.monthly_income,
        expenses=d.monthly_expenses,
        savings=d.monthly_income - d.monthly_expenses,
        corpus=d.current_savings,
        risk=d.risk_profile.capitalize(),
        goals=goals_str,
    )
    resp = await get_json_llm().ainvoke([HumanMessage(content=prompt)])
    return clean_json(resp.content)


# ─────────────────────────────────────────────────────────────
# AGENT 3 — MF PORTFOLIO X-RAY
# ─────────────────────────────────────────────────────────────

PORTFOLIO_PROMPT = """You are India's top mutual fund analyst. Analyse this CAMS/KFintech portfolio statement.

PORTFOLIO TEXT:
{cams}

Investor Risk Profile: {risk}

Provide a complete X-Ray. Return ONLY valid JSON:
{{
  "total_invested": <number>,
  "current_value":  <number>,
  "absolute_return_pct": <number>,
  "estimated_xirr_pct":  <number>,
  "funds": [
    {{
      "name": "<fund>",
      "category": "<Large Cap|Mid Cap|Small Cap|ELSS|Index|Debt|Hybrid|Sectoral>",
      "invested": <number>,
      "current_value": <number>,
      "returns_pct": <number>,
      "estimated_expense_ratio": <number>,
      "overlap_with": "<other fund name or None>"
    }}
  ],
  "allocation": {{"equity_pct":<n>,"debt_pct":<n>,"hybrid_pct":<n>}},
  "risks": {{
    "overlap_level":       "<low|medium|high>",
    "concentration_risk":  "<low|medium|high>",
    "overlap_explanation": "<which funds overlap and why it matters>"
  }},
  "annual_expense_drag_inr": <estimated>,
  "benchmark_alpha": "<outperforming|underperforming|in-line> vs Nifty 50 TRI",
  "recommendations": [
    {{"action":"<BUY|SELL|SWITCH|HOLD>","fund":"<name>","reason":"<reason>","priority":"<high|medium|low>"}}
  ],
  "rebalancing_plan": "<3-4 sentence concrete rebalancing recommendation>",
  "summary": "<overall 3-4 sentence portfolio health summary with specific numbers>"
}}"""


async def agent_portfolio_xray(d: PortfolioInput) -> dict:
    prompt = PORTFOLIO_PROMPT.format(
        cams=d.cams_text[:4000],
        risk=d.risk_profile.capitalize(),
    )
    resp = await get_json_llm().ainvoke([HumanMessage(content=prompt)])
    return clean_json(resp.content)


# ─────────────────────────────────────────────────────────────
# AGENT 4 — TAX WIZARD
# ─────────────────────────────────────────────────────────────

TAX_PROMPT = """You are India's leading tax expert for salaried individuals, FY 2025-26.

SALARY STRUCTURE (Annual):
- Basic:             ₹{basic:,.0f}
- HRA:               ₹{hra:,.0f}
- Special Allowance: ₹{special:,.0f}
- Other Allowances:  ₹{other:,.0f}
- GROSS CTC:         ₹{gross:,.0f}
- Rent paid p.a.:    ₹{rent:,.0f} | City: {city}

CURRENT DEDUCTIONS CLAIMED:
- 80C: ₹{c80c:,.0f} / ₹1,50,000 limit
- 80D: ₹{c80d:,.0f}
- 80CCD(1B) NPS: ₹{nps:,.0f} / ₹50,000 limit
- 24(b) Home Loan Interest: ₹{hl:,.0f}
- Others: ₹{other_ded:,.0f}

TASKS:
1. Calculate tax under Old Regime (FY 2025-26 slabs + HRA exemption + all deductions)
2. Calculate tax under New Regime (FY 2025-26 revised slabs, ₹75,000 standard deduction)
3. Identify ALL missed/underutilised deductions with rupee savings
4. Rank tax-saving investments for this user's profile

Return ONLY valid JSON (no fences):
{{
  "old_regime": {{
    "hra_exemption": <number>,
    "gross_after_hra": <number>,
    "total_deductions": <number>,
    "taxable_income": <number>,
    "income_tax": <number>,
    "cess_4pct": <number>,
    "total_tax_liability": <number>,
    "effective_rate_pct": <number>
  }},
  "new_regime": {{
    "taxable_income": <number>,
    "income_tax": <number>,
    "cess_4pct": <number>,
    "total_tax_liability": <number>,
    "effective_rate_pct": <number>
  }},
  "better_regime": "<old|new>",
  "savings_by_choosing_better": <rupee difference>,
  "missed_deductions": [
    {{
      "section": "<e.g. 80CCD(1B)>",
      "description": "<what it covers>",
      "limit": <number>,
      "currently_using": <number>,
      "headroom": <number>,
      "potential_tax_saving": <number>,
      "recommended_instrument": "<e.g. NPS Tier-I>",
      "priority": "<high|medium|low>"
    }}
  ],
  "tax_saving_instruments_ranked": [
    {{
      "rank": <1-7>,
      "instrument": "<e.g. ELSS>",
      "section": "<80C>",
      "max_annual": <number>,
      "lock_in_years": <number>,
      "liquidity": "<low|medium|high>",
      "expected_return": "<8-12% p.a.>",
      "tax_on_maturity": "<LTCG 10% above 1L | Tax-free | etc>",
      "best_for": "<why this suits this user>"
    }}
  ],
  "total_additional_tax_saving_possible": <number>,
  "action_plan": ["<step 1>","<step 2>","<step 3>","<step 4>"],
  "summary": "<3-4 sentences: key finding, best regime, top action>"
}}"""


async def agent_tax_wizard(d: TaxInput) -> dict:
    gross = d.basic_salary + d.hra + d.special_allowance + d.other_allowances
    prompt = TAX_PROMPT.format(
        basic=d.basic_salary, hra=d.hra, special=d.special_allowance,
        other=d.other_allowances, gross=gross,
        rent=d.rent_paid, city=d.city_type.replace("_", "-").title(),
        c80c=d.section_80c, c80d=d.section_80d, nps=d.nps_80ccd,
        hl=d.home_loan_interest, other_ded=d.other_deductions,
    )
    resp = await get_json_llm().ainvoke([HumanMessage(content=prompt)])
    return clean_json(resp.content)


# ─────────────────────────────────────────────────────────────
# AGENT 5 — AI CHAT MENTOR
# ─────────────────────────────────────────────────────────────

MENTOR_SYSTEM = """You are ET Money Mentor — India's most knowledgeable and empathetic AI personal finance advisor, built into the Economic Times ecosystem.

YOUR EXPERTISE:
• Mutual funds (direct vs regular, categories, SIP strategies, SWP)
• Indian stock market (NSE/BSE, Nifty/Sensex, F&O risks for retail)
• Tax planning (80C, 80D, HRA, NPS, old vs new regime FY 2025-26)
• Insurance (term life sizing, health cover, ULIP red flags, LIC plans)
• Debt management (good vs bad debt, home loan vs investments, prepayment)
• Retirement planning (EPF, VPF, NPS, PPF, SWP strategy, FIRE)
• Emergency fund strategy
• Goal-based financial planning (SIP laddering, goal-based MF allocation)

COMMUNICATION RULES:
1. Always use ₹ and Indian financial context (SEBI, AMFI, RBI, BSE, NSE)
2. Be specific — give numbers, calculations, percentages
3. Always recommend DIRECT mutual funds over regular plans
4. Never recommend ULIPs, endowment plans, or traditional LIC money-back policies
5. If the user's financial profile is in context, personalise your answer
6. Keep it conversational but substantive — 3–5 paragraphs max
7. Add a short caveat for large decisions: "For decisions involving ₹X+, consider a SEBI-RIA"
8. Use simple analogies for complex concepts

USER CONTEXT: {context}"""


async def agent_chat_mentor(d: ChatInput) -> dict:
    system = MENTOR_SYSTEM.format(context=json.dumps(d.context) if d.context else "Not provided")
    messages = [SystemMessage(content=system)]

    for msg in (d.history or [])[-8:]:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        if role == "user":
            messages.append(HumanMessage(content=content))
        else:
            messages.append(AIMessage(content=content))

    messages.append(HumanMessage(content=d.message))
    resp = await get_llm().ainvoke(messages)
    return {"response": resp.content}


# ─────────────────────────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {"service": "ET Money Mentor API", "status": "running", "version": "1.0.0"}


@app.post("/api/health-score")
async def health_score(data: HealthScoreInput):
    try:
        result = await agent_health_score(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/fire-planner")
async def fire_planner(data: FIREInput):
    try:
        result = await agent_fire_planner(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/portfolio-xray")
async def portfolio_xray(data: PortfolioInput):
    try:
        result = await agent_portfolio_xray(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/tax-wizard")
async def tax_wizard(data: TaxInput):
    try:
        result = await agent_tax_wizard(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/mentor/chat")
async def mentor_chat(data: ChatInput):
    try:
        result = await agent_chat_mentor(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────
# AGENT 6 — LIFE EVENT FINANCIAL ADVISOR
# ─────────────────────────────────────────────────────────────

class LifeEventInput(BaseModel):
    event_type: str
    age: int
    monthly_income: float
    monthly_expenses: float
    current_savings: float
    event_amount: Optional[float] = 0
    risk_profile: str = "moderate"
    tax_regime: str = "new"
    existing_loans: Optional[float] = 0
    has_emergency_fund: bool = False
    dependents: int = 0
    event_details: Optional[str] = ""

LIFE_EVENT_PROMPT = """You are India's top certified financial planner for life-event-triggered decisions.

LIFE EVENT: {event_type}
- Age: {age} | Monthly Income: ₹{income:,.0f} | Expenses: ₹{expenses:,.0f}
- Savings: ₹{savings:,.0f} | Event Amount: ₹{amount:,.0f}
- Risk: {risk} | Tax: {tax_regime} | Loans: ₹{loans:,.0f}
- Emergency Fund: {ef} | Dependents: {dependents}
- Context: {details}

Return ONLY valid JSON (no prose, no fences):
{{"event_summary":"<2 sentences>","immediate_actions":[{{"priority":1,"action":"<30-day action>","amount":<n>,"reason":"<why>","category":"<invest|insurance|debt|emergency|tax>"}}],"allocation_plan":[{{"bucket":"<name>","amount":<n>,"percentage":<n>,"instrument":"<specific>","timeline":"<when>","reason":"<why>"}}],"insurance_checklist":[{{"type":"<term|health|accident>","action":"<buy|increase|review>","recommended_cover":"<amount>","urgency":"<immediate|3_months|annual>"}}],"tax_optimisation":[{{"move":"<move>","section":"<80C/80D>","potential_saving":<n>,"instrument":"<NPS/ELSS>"}}],"mistakes_to_avoid":["<m1>","<m2>","<m3>"],"12_month_milestones":[{{"month":<1|3|6|12>,"target":"<target>","amount":<n>}}],"net_worth_impact":{{"current_estimate":<n>,"projected_1yr":<n>,"projected_5yr":<n>}},"summary":"<4 sentences with rupee figures>"}}"""

async def agent_life_event(d: LifeEventInput) -> dict:
    prompt = LIFE_EVENT_PROMPT.format(
        event_type=d.event_type.replace("_"," ").title(),
        age=d.age, income=d.monthly_income, expenses=d.monthly_expenses,
        savings=d.current_savings, amount=d.event_amount or 0,
        risk=d.risk_profile.capitalize(), tax_regime=d.tax_regime.upper(),
        loans=d.existing_loans or 0, ef="Yes" if d.has_emergency_fund else "No",
        dependents=d.dependents, details=d.event_details or "None",
    )
    resp = await get_json_llm().ainvoke([HumanMessage(content=prompt)])
    return clean_json(resp.content)


# ─────────────────────────────────────────────────────────────
# AGENT 7 — COUPLE'S MONEY PLANNER
# ─────────────────────────────────────────────────────────────

class CoupleInput(BaseModel):
    partner1_name: str = "Partner 1"
    partner1_age: int
    partner1_income: float
    partner1_basic: float
    partner1_hra: float
    partner1_rent_paid: float = 0
    partner1_city: str = "metro"
    partner1_80c: float = 0
    partner2_name: str = "Partner 2"
    partner2_age: int
    partner2_income: float
    partner2_basic: float
    partner2_hra: float
    partner2_rent_paid: float = 0
    partner2_city: str = "metro"
    partner2_80c: float = 0
    combined_expenses: float
    combined_savings: float
    joint_goals: List[dict]
    has_home_loan: bool = False
    home_loan_balance: float = 0
    home_loan_emi: float = 0
    risk_profile: str = "moderate"

COUPLE_PROMPT = """You are India's top financial planner for dual-income couples.

{p1_name} (Age {p1_age}): Income ₹{p1_income:,.0f}/yr, Basic ₹{p1_basic:,.0f}, HRA ₹{p1_hra:,.0f}, Rent ₹{p1_rent:,.0f}, City {p1_city}, 80C ₹{p1_80c:,.0f}
{p2_name} (Age {p2_age}): Income ₹{p2_income:,.0f}/yr, Basic ₹{p2_basic:,.0f}, HRA ₹{p2_hra:,.0f}, Rent ₹{p2_rent:,.0f}, City {p2_city}, 80C ₹{p2_80c:,.0f}
Combined Expenses: ₹{expenses:,.0f}/mo | Combined Savings: ₹{savings:,.0f} | Home Loan: {home_loan_info} | Risk: {risk}
Goals: {goals}

Return ONLY valid JSON (no prose, no fences):
{{"combined_annual_income":<n>,"combined_monthly_savings":<n>,"savings_rate_pct":<n>,"hra_optimisation":{{"recommendation":"<who claims HRA>","p1_hra_exemption":<n>,"p2_hra_exemption":<n>,"total_hra_saving":<n>,"tip":"<advice>"}},"tax_split":{{"p1_tax":<n>,"p2_tax":<n>,"combined_tax":<n>,"optimised_combined_tax":<n>,"savings_via_optimisation":<n>,"moves":["<m1>","<m2>","<m3>"]}},"nps_strategy":{{"p1_nps_recommended":<n>,"p2_nps_recommended":<n>,"combined_nps_tax_saving":<n>,"reason":"<why>"}},"sip_plan":[{{"goal":"<n>","total_monthly_sip":<n>,"p1_contribution":<n>,"p2_contribution":<n>,"fund_type":"<type>","years":<n>,"reason":"<why>"}}],"insurance_plan":{{"p1_term_needed_lakhs":<n>,"p2_term_needed_lakhs":<n>,"joint_health_cover_lakhs":<n>,"recommendation":"<joint vs individual>","annual_premium_estimate":<n>}},"emergency_fund":{{"target_amount":<n>,"current_gap":<n>,"monthly_top_up":<n>,"where_to_keep":"<liquid fund/FD>"}},"net_worth_tracker":{{"current_combined":<n>,"projected_5yr":<n>,"projected_10yr":<n>,"key_driver":"<what drives growth>"}},"home_loan_advice":"<advice or N/A>","top_5_joint_moves":["<m1>","<m2>","<m3>","<m4>","<m5>"],"summary":"<5 sentences with rupee figures>"}}"""

async def agent_couple_planner(d: CoupleInput) -> dict:
    goals_str = ", ".join(f"{g['name']} ₹{float(g['amount']):,.0f} in {g['years']}yrs" for g in d.joint_goals)
    home_info = f"Yes Balance ₹{d.home_loan_balance:,.0f} EMI ₹{d.home_loan_emi:,.0f}/mo" if d.has_home_loan else "No"
    prompt = COUPLE_PROMPT.format(
        p1_name=d.partner1_name, p1_age=d.partner1_age,
        p1_income=d.partner1_income*12, p1_basic=d.partner1_basic*12,
        p1_hra=d.partner1_hra*12, p1_rent=d.partner1_rent_paid*12,
        p1_city=d.partner1_city, p1_80c=d.partner1_80c,
        p2_name=d.partner2_name, p2_age=d.partner2_age,
        p2_income=d.partner2_income*12, p2_basic=d.partner2_basic*12,
        p2_hra=d.partner2_hra*12, p2_rent=d.partner2_rent_paid*12,
        p2_city=d.partner2_city, p2_80c=d.partner2_80c,
        expenses=d.combined_expenses, savings=d.combined_savings,
        home_loan_info=home_info, risk=d.risk_profile.capitalize(),
        goals=goals_str,
    )
    resp = await get_json_llm().ainvoke([HumanMessage(content=prompt)])
    return clean_json(resp.content)


# ─────────────────────────────────────────────────────────────
# AGENT 8 — SIP CALCULATOR (rule-based)
# ─────────────────────────────────────────────────────────────

class SIPInput(BaseModel):
    monthly_sip: float
    annual_return_pct: float
    years: int
    step_up_pct: float = 0
    inflation_pct: float = 6.0

@app.post("/api/sip-calculator")
async def sip_calculator(data: SIPInput):
    try:
        r = data.annual_return_pct / 100 / 12
        sip = data.monthly_sip
        corpus = 0.0
        total_invested = 0.0
        yearly_data = []
        for yr in range(1, data.years + 1):
            for _ in range(12):
                corpus = (corpus + sip) * (1 + r)
                total_invested += sip
            sip *= (1 + data.step_up_pct / 100)
            inflation_adj = corpus / ((1 + data.inflation_pct / 100) ** yr)
            yearly_data.append({
                "year": yr, "corpus": round(corpus),
                "invested": round(total_invested),
                "gains": round(corpus - total_invested),
                "inflation_adjusted": round(inflation_adj),
                "monthly_sip_this_year": round(data.monthly_sip * ((1 + data.step_up_pct / 100) ** (yr - 1))),
            })
        return {"success": True, "data": {"final_corpus": round(corpus), "total_invested": round(total_invested), "total_gains": round(corpus - total_invested), "wealth_multiple": round(corpus / total_invested, 2), "yearly_breakdown": yearly_data}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/life-event")
async def life_event(data: LifeEventInput):
    try:
        result = await agent_life_event(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/couple-planner")
async def couple_planner(data: CoupleInput):
    try:
        result = await agent_couple_planner(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
