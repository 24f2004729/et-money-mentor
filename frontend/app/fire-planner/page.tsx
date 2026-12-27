"use client";
import { useState } from "react";
import { api, fmt } from "@/lib/api";
import { DemoPresetBar } from "@/components/DemoPresetBar";

interface Goal { name: string; amount: number; years: number; }
interface FIREResult {
  fire_corpus_needed: number;
  current_trajectory_corpus: number;
  monthly_sip_needed: number;
  surplus_or_gap: number;
  fire_achievable: boolean;
  goals_analysis: { name: string; target_today: number; inflation_adjusted: number; years_away: number; monthly_sip: number; fund_category: string; rationale: string; }[];
  asset_allocation: { equity: number; debt: number; gold: number; equity_split: { large_cap: number; mid_cap: number; small_cap: number }; suggested_funds: string[]; };
  milestones: { year_from_now: number; age: number; target_corpus: number; action: string; }[];
  insurance_gaps: { term_needed_lakhs: number; health_needed_lakhs: number; reasoning: string; };
  tax_moves: string[];
  summary: string;
}

export default function FIREPlannerPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FIREResult | null>(null);
  const [error, setError] = useState("");
  const [newGoal, setNewGoal] = useState<Goal>({ name: "", amount: 1000000, years: 5 });
  const [activePreset, setActivePreset] = useState<string>("");

  const DEFAULT_FIRE = {
    age: 28,
    monthly_income: 80000,
    monthly_expenses: 45000,
    current_savings: 500000,
    target_retirement_age: 50,
    life_expectancy: 85,
    risk_profile: "moderate",
    goals: [] as Goal[],
  };

  const applyFirePreset = (id: string) => {
    setActivePreset(id);
    setError("");
    if (id === "coast") {
      setForm({
        age: 26,
        monthly_income: 120000,
        monthly_expenses: 50000,
        current_savings: 900000,
        target_retirement_age: 45,
        life_expectancy: 85,
        risk_profile: "aggressive",
        goals: [
          { name: "Home Down Payment", amount: 2500000, years: 6 },
          { name: "International Sabbatical", amount: 800000, years: 4 },
        ],
      });
    } else if (id === "family_fire") {
      setForm({
        age: 35,
        monthly_income: 260000,
        monthly_expenses: 125000,
        current_savings: 5800000,
        target_retirement_age: 52,
        life_expectancy: 88,
        risk_profile: "moderate",
        goals: [
          { name: "Child Higher Education", amount: 6000000, years: 13 },
          { name: "Parents Healthcare Buffer", amount: 1500000, years: 5 },
        ],
      });
    }
  };

  const [form, setForm] = useState({
    age: 28,
    monthly_income: 80000,
    monthly_expenses: 45000,
    current_savings: 500000,
    target_retirement_age: 50,
    life_expectancy: 85,
    risk_profile: "moderate",
    goals: [] as Goal[],
  });

  const set = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }));

  const addGoal = () => {
    if (newGoal.name.trim()) {
      set("goals", [...form.goals, { ...newGoal }]);
      setNewGoal({ name: "", amount: 1000000, years: 5 });
    }
  };

  const removeGoal = (i: number) => set("goals", form.goals.filter((_, idx) => idx !== i));

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.firePlanner(form) as FIREResult;
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ── Results ──
  if (result) {
    const gap = result.surplus_or_gap;
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-extrabold mb-1">Your FIRE Roadmap</h1>
        <p className="text-gray-400 text-sm mb-8">Personalised path to Financial Independence</p>

        {/* Hero metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "FIRE Corpus Needed", value: fmt(result.fire_corpus_needed), accent: "text-amber-400" },
            { label: "Current Trajectory", value: fmt(result.current_trajectory_corpus), accent: "text-blue-400" },
            { label: "Monthly SIP Needed", value: fmt(result.monthly_sip_needed), accent: "text-emerald-400" },
            { label: gap >= 0 ? "Surplus" : "Shortfall", value: fmt(Math.abs(gap)), accent: gap >= 0 ? "text-emerald-400" : "text-red-400" },
          ].map(m => (
            <div key={m.label} className="bg-[#111827] border border-[#1f2937] rounded-xl p-4">
              <div className={`text-xl font-extrabold ${m.accent}`}>{m.value}</div>
              <div className="text-gray-400 text-xs mt-1">{m.label}</div>
            </div>
          ))}
        </div>

        {/* FIRE status banner */}
        <div className={`rounded-xl p-4 mb-8 border ${result.fire_achievable ? "bg-emerald-500/10 border-emerald-500/30" : "bg-red-500/10 border-red-500/30"}`}>
          <p className={`font-semibold text-sm ${result.fire_achievable ? "text-emerald-400" : "text-red-400"}`}>
            {result.fire_achievable ? "✅ FIRE is achievable at your target age!" : "⚠️ FIRE needs a bigger monthly SIP or adjusted target age."}
          </p>
          <p className="text-gray-400 text-xs mt-1">{result.summary}</p>
        </div>

        {/* Goals */}
        <h2 className="font-bold text-lg mb-4">Goals Analysis</h2>
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {result.goals_analysis.map((g, i) => (
            <div key={i} className="bg-[#111827] border border-[#1f2937] rounded-xl p-5">
              <div className="flex justify-between mb-3">
                <h3 className="font-semibold">{g.name}</h3>
                <span className="text-xs text-gray-500">{g.years_away} yrs away</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div className="bg-[#1f2937] rounded-lg p-2">
                  <div className="text-gray-500">Today's Cost</div>
                  <div className="font-semibold text-white">{fmt(g.target_today)}</div>
                </div>
                <div className="bg-[#1f2937] rounded-lg p-2">
                  <div className="text-gray-500">Inflation-adjusted</div>
                  <div className="font-semibold text-amber-400">{fmt(g.inflation_adjusted)}</div>
                </div>
              </div>
              <div className="flex items-center justify-between bg-emerald-500/10 rounded-lg p-2">
                <div className="text-xs text-gray-400">Monthly SIP needed</div>
                <div className="font-bold text-emerald-400">{fmt(g.monthly_sip)}/mo</div>
              </div>
              <div className="text-xs text-gray-500 mt-2">📦 {g.fund_category} — {g.rationale}</div>
            </div>
          ))}
        </div>

        {/* Asset Allocation */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">Recommended Asset Allocation</h2>
          <div className="flex gap-3 mb-4">
            {[
              { label: "Equity", pct: result.asset_allocation.equity, color: "bg-emerald-500" },
              { label: "Debt",   pct: result.asset_allocation.debt,   color: "bg-blue-500"   },
              { label: "Gold",   pct: result.asset_allocation.gold,   color: "bg-amber-500"  },
            ].map(a => (
              <div key={a.label} className="flex-1 bg-[#1f2937] rounded-xl p-3 text-center">
                <div className={`text-2xl font-extrabold text-white`}>{a.pct}%</div>
                <div className="text-xs text-gray-400 mt-1">{a.label}</div>
                <div className={`h-1.5 ${a.color} rounded-full mt-2`} style={{ width: `${a.pct}%` }} />
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-400 mt-2">
            <span className="text-white font-medium">Suggested funds: </span>
            {result.asset_allocation.suggested_funds.join(" · ")}
          </div>
        </div>

        {/* Milestones */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">🏁 Milestones</h2>
          <div className="relative">
            <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-[#1f2937]" />
            <div className="space-y-4">
              {result.milestones.map((m, i) => (
                <div key={i} className="flex gap-4 items-start pl-9 relative">
                  <div className="absolute left-0 w-6 h-6 rounded-full border-2 border-emerald-500 bg-[#111827] flex items-center justify-center text-xs text-emerald-400 font-bold">
                    {m.year_from_now}
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Year {m.year_from_now} · Age {m.age}</div>
                    <div className="font-medium text-sm text-white">{m.action}</div>
                    <div className="text-xs text-emerald-400">Target corpus: {fmt(m.target_corpus)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tax moves */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-3">🧾 Tax Optimisation Moves</h2>
          <ul className="space-y-2">
            {result.tax_moves.map((t, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-emerald-400 flex-shrink-0">✓</span>{t}
              </li>
            ))}
          </ul>
        </div>

        <button onClick={() => setResult(null)} className="btn-secondary">← Recalculate</button>
      </div>
    );
  }

  // ── Form ──
  const STEPS = ["Your Details", "Life Goals", "Risk Profile"];
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-1">FIRE Path Planner</h1>
      <p className="text-gray-400 text-sm mb-6">Your personalised roadmap to financial independence</p>

      <DemoPresetBar
        presets={[
          { id: "coast", label: "Aggressive Tech FIRE (Age 26)", subtitle: "Retire at 45 · 2 pre-loaded goals" },
          { id: "family_fire", label: "Family Balanced FIRE (Age 35)", subtitle: "Retire at 52 · education + medical goals" },
        ]}
        activeId={activePreset}
        onSelect={applyFirePreset}
        onReset={() => { setForm(DEFAULT_FIRE); setActivePreset(""); setStep(0); setError(""); }}
        onRunNow={handleSubmit}
        loading={loading}
      />

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
              i < step ? "step-done text-white" : i === step ? "step-active text-emerald-400" : "step-pending text-gray-600"
            }`}>{i < step ? "✓" : i + 1}</div>
            {i < STEPS.length - 1 && <div className={`h-0.5 w-8 ${i < step ? "bg-emerald-500" : "bg-[#1f2937]"}`} />}
          </div>
        ))}
        <span className="ml-2 text-xs text-gray-500">{STEPS[step]}</span>
      </div>

      <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
        {/* Step 0: Details */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Your Financial Profile</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k:"age", label:"Your Age", v: form.age },
                { k:"target_retirement_age", label:"Retire at Age", v: form.target_retirement_age },
                { k:"monthly_income", label:"Monthly Income (₹)", v: form.monthly_income },
                { k:"monthly_expenses", label:"Monthly Expenses (₹)", v: form.monthly_expenses },
                { k:"current_savings", label:"Current Portfolio (₹)", v: form.current_savings },
                { k:"life_expectancy", label:"Life Expectancy", v: form.life_expectancy },
              ].map(f => (
                <div key={f.k}>
                  <label className="text-xs text-gray-400 mb-1 block">{f.label}</label>
                  <input type="number" value={f.v} onChange={e => set(f.k, +e.target.value)} className="field" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Goals */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-1">Life Goals</h2>
            <p className="text-gray-400 text-xs mb-4">Add financial goals beyond retirement (house, education, travel, etc.)</p>
            {form.goals.map((g, i) => (
              <div key={i} className="flex items-center justify-between bg-[#1f2937] rounded-xl p-3 text-sm">
                <div>
                  <span className="font-medium">{g.name}</span>
                  <span className="text-gray-400 text-xs ml-2">₹{g.amount.toLocaleString("en-IN")} in {g.years} years</span>
                </div>
                <button onClick={() => removeGoal(i)} className="text-red-400 text-xs hover:text-red-300">✕</button>
              </div>
            ))}
            <div className="bg-[#1f2937] rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-medium text-gray-300">Add a Goal</h3>
              <input placeholder="Goal name (e.g. Child's Education)" value={newGoal.name} onChange={e => setNewGoal(g => ({ ...g, name: e.target.value }))} className="field" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Amount (₹)</label>
                  <input type="number" value={newGoal.amount} onChange={e => setNewGoal(g => ({ ...g, amount: +e.target.value }))} className="field" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Years from now</label>
                  <input type="number" value={newGoal.years} onChange={e => setNewGoal(g => ({ ...g, years: +e.target.value }))} className="field" />
                </div>
              </div>
              <button onClick={addGoal} className="btn-secondary w-full text-center">+ Add Goal</button>
            </div>
          </div>
        )}

        {/* Step 2: Risk */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Risk Profile</h2>
            <div className="space-y-3">
              {[
                { k:"conservative", title:"Conservative 🛡️", desc:"FD, debt funds, PPF. Low volatility, stable returns (7-8%/yr). Suited for those close to retirement." },
                { k:"moderate",     title:"Moderate ⚖️",     desc:"Mix of equity and debt. Balanced growth (9-10%/yr). Suited for 5-10 year horizon." },
                { k:"aggressive",   title:"Aggressive 🚀",   desc:"Primarily equity (large, mid, small cap). Higher growth (11-13%/yr), accepts short-term volatility." },
              ].map(r => (
                <button
                  key={r.k}
                  onClick={() => set("risk_profile", r.k)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    form.risk_profile === r.k
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-[#374151] hover:border-[#4b5563]"
                  }`}
                >
                  <p className="font-semibold text-sm">{r.title}</p>
                  <p className="text-gray-400 text-xs mt-1">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="btn-secondary">← Back</button>
          {step < 2 ? (
            <button onClick={() => setStep(s => s + 1)} className="btn-primary">Next →</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Building your roadmap...
                </span>
              ) : "Build My FIRE Plan →"}
            </button>
          )}
        </div>
        {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
      </div>
    </div>
  );
}
