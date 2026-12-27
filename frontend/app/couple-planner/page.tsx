"use client";
import { useState } from "react";
import { api, fmt } from "@/lib/api";
import { SplitBar, DonutChart, NetWorthBars } from "@/components/Charts";
import { DemoPresetBar } from "@/components/DemoPresetBar";

interface Goal { name: string; amount: number; years: number; }

interface CoupleResult {
  combined_annual_income: number; combined_monthly_savings: number; savings_rate_pct: number;
  hra_optimisation: { recommendation: string; p1_hra_exemption: number; p2_hra_exemption: number; total_hra_saving: number; tip: string };
  tax_split: { p1_tax: number; p2_tax: number; combined_tax: number; optimised_combined_tax: number; savings_via_optimisation: number; moves: string[] };
  nps_strategy: { p1_nps_recommended: number; p2_nps_recommended: number; combined_nps_tax_saving: number; reason: string };
  sip_plan: { goal: string; total_monthly_sip: number; p1_contribution: number; p2_contribution: number; fund_type: string; years: number; reason: string }[];
  insurance_plan: { p1_term_needed_lakhs: number; p2_term_needed_lakhs: number; joint_health_cover_lakhs: number; recommendation: string; annual_premium_estimate: number };
  emergency_fund: { target_amount: number; current_gap: number; monthly_top_up: number; where_to_keep: string };
  net_worth_tracker: { current_combined: number; projected_5yr: number; projected_10yr: number; key_driver: string };
  home_loan_advice: string;
  top_5_joint_moves: string[];
  summary: string;
}

export default function CouplePlannerPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CoupleResult | null>(null);
  const [error, setError] = useState("");
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoal, setNewGoal] = useState<Goal>({ name: "", amount: 2000000, years: 10 });
  const [activePreset, setActivePreset] = useState<string>("");

  const DEFAULT_COUPLE = {
    partner1_name: "Partner 1", partner1_age: 29, partner1_income: 90000,
    partner1_basic: 45000, partner1_hra: 22500, partner1_rent_paid: 20000,
    partner1_city: "metro", partner1_80c: 50000,
    partner2_name: "Partner 2", partner2_age: 27, partner2_income: 70000,
    partner2_basic: 35000, partner2_hra: 17500, partner2_rent_paid: 0,
    partner2_city: "metro", partner2_80c: 30000,
    combined_expenses: 80000, combined_savings: 800000,
    has_home_loan: false, home_loan_balance: 0, home_loan_emi: 0,
    risk_profile: "moderate",
  };

  const applyCouplePreset = (id: string) => {
    setActivePreset(id);
    setError("");
    if (id === "dink") {
      setForm({
        partner1_name: "Aarav", partner1_age: 28, partner1_income: 120000,
        partner1_basic: 60000, partner1_hra: 30000, partner1_rent_paid: 35000,
        partner1_city: "metro", partner1_80c: 100000,
        partner2_name: "Meera", partner2_age: 27, partner2_income: 95000,
        partner2_basic: 47500, partner2_hra: 23750, partner2_rent_paid: 0,
        partner2_city: "metro", partner2_80c: 60000,
        combined_expenses: 95000, combined_savings: 1400000,
        has_home_loan: false, home_loan_balance: 0, home_loan_emi: 0,
        risk_profile: "aggressive",
      });
      setGoals([
        { name: "First Home Down Payment", amount: 3000000, years: 5 },
        { name: "Europe Trip", amount: 600000, years: 2 },
      ]);
    } else if (id === "loan") {
      setForm({
        partner1_name: "Vikram", partner1_age: 35, partner1_income: 210000,
        partner1_basic: 105000, partner1_hra: 52500, partner1_rent_paid: 0,
        partner1_city: "metro", partner1_80c: 150000,
        partner2_name: "Priya", partner2_age: 33, partner2_income: 165000,
        partner2_basic: 82500, partner2_hra: 41250, partner2_rent_paid: 0,
        partner2_city: "metro", partner2_80c: 120000,
        combined_expenses: 160000, combined_savings: 5200000,
        has_home_loan: true, home_loan_balance: 4800000, home_loan_emi: 54000,
        risk_profile: "moderate",
      });
      setGoals([
        { name: "Child College Fund", amount: 7500000, years: 14 },
        { name: "Joint Early Retirement", amount: 35000000, years: 18 },
      ]);
    }
  };

  const [form, setForm] = useState({
    partner1_name: "Partner 1", partner1_age: 29, partner1_income: 90000,
    partner1_basic: 45000, partner1_hra: 22500, partner1_rent_paid: 20000,
    partner1_city: "metro", partner1_80c: 50000,
    partner2_name: "Partner 2", partner2_age: 27, partner2_income: 70000,
    partner2_basic: 35000, partner2_hra: 17500, partner2_rent_paid: 0,
    partner2_city: "metro", partner2_80c: 30000,
    combined_expenses: 80000, combined_savings: 800000,
    has_home_loan: false, home_loan_balance: 0, home_loan_emi: 0,
    risk_profile: "moderate",
  });

  const set = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }));
  const addGoal = () => { if (newGoal.name.trim()) { setGoals(g => [...g, { ...newGoal }]); setNewGoal({ name: "", amount: 2000000, years: 10 }); } };

  const handleSubmit = async () => {
    setLoading(true); setError("");
    try {
      const data = await api.couplePlanner({ ...form, joint_goals: goals }) as CoupleResult;
      setResult(data);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : "Error"); }
    finally { setLoading(false); }
  };

  if (result) {
    const p1Name = form.partner1_name;
    const p2Name = form.partner2_name;
    const taxSaving = result.tax_split?.savings_via_optimisation ?? 0;

    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-extrabold mb-1">💍 Couple's Financial Plan</h1>
        <p className="text-gray-400 text-sm mb-8">{p1Name} & {p2Name} — Optimised together</p>

        {/* Hero metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Combined Income",   value: fmt(result.combined_annual_income / 12) + "/mo",     accent: "text-white" },
            { label: "Monthly Savings",   value: fmt(result.combined_monthly_savings),                accent: "text-emerald-400" },
            { label: "Savings Rate",      value: `${result.savings_rate_pct?.toFixed(0)}%`,           accent: "text-amber-400" },
            { label: "Tax Optimisation",  value: fmt(taxSaving) + "/yr",                             accent: "text-violet-400" },
          ].map(m => (
            <div key={m.label} className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 text-center">
              <div className={`text-xl font-extrabold ${m.accent}`}>{m.value}</div>
              <div className="text-gray-500 text-xs mt-1">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Income split + Net Worth */}
        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-4">Income & Contribution Split</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 mb-2">Monthly Income</p>
                <SplitBar p1Label={p1Name} p1Val={form.partner1_income} p2Label={p2Name} p2Val={form.partner2_income} />
              </div>
              {result.sip_plan.slice(0, 2).map((sip, i) => (
                <div key={i}>
                  <p className="text-xs text-gray-400 mb-2">SIP — {sip.goal}</p>
                  <SplitBar p1Label={p1Name} p1Val={sip.p1_contribution} p2Label={p2Name} p2Val={sip.p2_contribution} />
                  <p className="text-xs text-gray-500 mt-1">Total: {fmt(sip.total_monthly_sip)}/mo · {sip.fund_type}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-4">Combined Net Worth Projection</h2>
            <NetWorthBars bars={[
              { label: "Today",   value: result.net_worth_tracker.current_combined, color: "#374151" },
              { label: "5 Years", value: result.net_worth_tracker.projected_5yr,    color: "#10b981" },
              { label: "10 Years",value: result.net_worth_tracker.projected_10yr,   color: "#f59e0b" },
            ]} />
            <p className="text-xs text-gray-500 mt-3">🚀 Key driver: {result.net_worth_tracker.key_driver}</p>
          </div>
        </div>

        {/* HRA Optimisation */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">🏠 HRA Optimisation</h2>
            <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full font-medium">
              Save {fmt(result.hra_optimisation.total_hra_saving)}/yr
            </span>
          </div>
          <p className="text-sm text-gray-300 mb-3">{result.hra_optimisation.recommendation}</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: `${p1Name} HRA Exemption`, val: result.hra_optimisation.p1_hra_exemption },
              { label: `${p2Name} HRA Exemption`, val: result.hra_optimisation.p2_hra_exemption },
              { label: "Total HRA Saving",         val: result.hra_optimisation.total_hra_saving, highlight: true },
            ].map((item, i) => (
              <div key={i} className={`rounded-xl p-3 text-center ${item.highlight ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-[#1f2937]"}`}>
                <div className={`text-lg font-extrabold ${item.highlight ? "text-emerald-400" : "text-white"}`}>{fmt(item.val)}</div>
                <div className="text-xs text-gray-400 mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-blue-400 mt-3">💡 {result.hra_optimisation.tip}</p>
        </div>

        {/* Tax Split */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">🧾 Tax Optimisation</h2>
            <span className="text-xs bg-violet-500/10 text-violet-400 border border-violet-500/20 px-3 py-1 rounded-full font-medium">
              Save {fmt(result.tax_split.savings_via_optimisation)}/yr
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <SplitBar
              p1Label={`${p1Name} Tax`} p1Val={result.tax_split.p1_tax}
              p2Label={`${p2Name} Tax`} p2Val={result.tax_split.p2_tax}
              color1="#ef4444" color2="#f97316"
            />
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: `${p1Name}'s Tax`, val: result.tax_split.p1_tax, color: "text-white" },
              { label: `${p2Name}'s Tax`, val: result.tax_split.p2_tax, color: "text-white" },
              { label: "After Optimisation", val: result.tax_split.optimised_combined_tax, color: "text-emerald-400" },
            ].map((item, i) => (
              <div key={i} className="bg-[#1f2937] rounded-xl p-3 text-center">
                <div className={`text-lg font-extrabold ${item.color}`}>{fmt(item.val)}</div>
                <div className="text-xs text-gray-400 mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>
          <ul className="space-y-1">
            {result.tax_split.moves.map((m, i) => (
              <li key={i} className="text-sm text-gray-300 flex gap-2"><span className="text-emerald-400">✓</span>{m}</li>
            ))}
          </ul>
        </div>

        {/* NPS Strategy */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">🏦 NPS Strategy</h2>
            <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full">
              Save {fmt(result.nps_strategy.combined_nps_tax_saving)}/yr in tax
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div className="bg-[#1f2937] rounded-xl p-4 text-center">
              <div className="text-white font-bold">{fmt(result.nps_strategy.p1_nps_recommended)}/yr</div>
              <div className="text-gray-400 text-xs mt-1">{p1Name}'s NPS</div>
            </div>
            <div className="bg-[#1f2937] rounded-xl p-4 text-center">
              <div className="text-white font-bold">{fmt(result.nps_strategy.p2_nps_recommended)}/yr</div>
              <div className="text-gray-400 text-xs mt-1">{p2Name}'s NPS</div>
            </div>
          </div>
          <p className="text-xs text-gray-400">{result.nps_strategy.reason}</p>
        </div>

        {/* Insurance + Emergency Fund */}
        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-3">🛡️ Insurance Plan</h2>
            <div className="space-y-2 text-sm">
              {[
                { label: `${p1Name} Term Insurance`, val: `₹${result.insurance_plan.p1_term_needed_lakhs}L cover` },
                { label: `${p2Name} Term Insurance`, val: `₹${result.insurance_plan.p2_term_needed_lakhs}L cover` },
                { label: "Health Insurance",          val: `₹${result.insurance_plan.joint_health_cover_lakhs}L floater` },
                { label: "Est. Annual Premium",        val: fmt(result.insurance_plan.annual_premium_estimate) },
              ].map((row, i) => (
                <div key={i} className="flex justify-between bg-[#1f2937] rounded-lg px-3 py-2">
                  <span className="text-gray-400">{row.label}</span>
                  <span className="font-medium text-white">{row.val}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-blue-400 mt-3">💡 {result.insurance_plan.recommendation}</p>
          </div>

          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-3">🆘 Emergency Fund</h2>
            <div className="space-y-2">
              {[
                { label: "Target (6 months)",  val: fmt(result.emergency_fund.target_amount) },
                { label: "Current Gap",         val: fmt(result.emergency_fund.current_gap),       red: true },
                { label: "Monthly Top-up",      val: fmt(result.emergency_fund.monthly_top_up) + "/mo" },
                { label: "Keep it in",          val: result.emergency_fund.where_to_keep },
              ].map((row, i) => (
                <div key={i} className="flex justify-between bg-[#1f2937] rounded-lg px-3 py-2 text-sm">
                  <span className="text-gray-400">{row.label}</span>
                  <span className={`font-medium ${(row as {red?: boolean}).red ? "text-red-400" : "text-white"}`}>{row.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top 5 Moves */}
        <div className="bg-gradient-to-r from-emerald-500/10 to-violet-500/5 border border-emerald-500/20 rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">🏆 Top 5 Joint Financial Moves</h2>
          <ol className="space-y-2">
            {result.top_5_joint_moves.map((m, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-300">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs flex items-center justify-center font-bold flex-shrink-0">{i + 1}</span>
                {m}
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-5 mb-6">
          <p className="text-gray-300 text-sm leading-relaxed">{result.summary}</p>
        </div>
        <button onClick={() => setResult(null)} className="btn-secondary">← Recalculate</button>
      </div>
    );
  }

  const STEPS = ["Partner 1", "Partner 2", "Goals & Extras"];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-1">💍 Couple's Money Planner</h1>
      <p className="text-gray-400 text-sm mb-6">India's first AI-powered joint financial planning tool</p>

      <DemoPresetBar
        presets={[
          { id: "dink", label: "Aarav & Meera (₹25.8L/yr)", subtitle: "Metro rent HRA split · 2 joint goals" },
          { id: "loan", label: "Vikram & Priya (₹45L/yr)", subtitle: "Active home loan · college + retirement" },
        ]}
        activeId={activePreset}
        onSelect={applyCouplePreset}
        onReset={() => { setForm(DEFAULT_COUPLE); setGoals([]); setActivePreset(""); setStep(0); setError(""); }}
        onRunNow={handleSubmit}
        loading={loading}
      />

      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${i < step ? "step-done text-white" : i === step ? "step-active text-emerald-400" : "step-pending text-gray-600"}`}>
              {i < step ? "✓" : i + 1}
            </div>
            {i < STEPS.length - 1 && <div className={`h-0.5 w-8 ${i < step ? "bg-emerald-500" : "bg-[#1f2937]"}`} />}
          </div>
        ))}
        <span className="ml-2 text-xs text-gray-500">{STEPS[step]}</span>
      </div>

      <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
        {(step === 0 || step === 1) && (() => {
          const pfx = step === 0 ? "partner1" : "partner2";
          const emoji = step === 0 ? "👤" : "👤";
          return (
            <div className="space-y-4">
              <h2 className="font-bold text-lg mb-4">{emoji} {step === 0 ? "First" : "Second"} Partner's Details</h2>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Name</label>
                <input value={(form as unknown as Record<string, string>)[`${pfx}_name`]} onChange={e => set(`${pfx}_name`, e.target.value)} className="field" placeholder={`Partner ${step + 1} name`} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { k: "age", label: "Age" },
                  { k: "income", label: "Monthly Income (₹)" },
                  { k: "basic", label: "Monthly Basic (₹)" },
                  { k: "hra", label: "Monthly HRA (₹)" },
                  { k: "rent_paid", label: "Monthly Rent Paid (₹)" },
                  { k: "80c", label: "Annual 80C Invested (₹)" },
                ].map(f => (
                  <div key={f.k}>
                    <label className="text-xs text-gray-400 mb-1 block">{f.label}</label>
                    <input type="number" value={(form as unknown as Record<string, number>)[`${pfx}_${f.k}`]} onChange={e => set(`${pfx}_${f.k}`, +e.target.value)} className="field" />
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">City Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {["metro","non_metro"].map(c => (
                    <button key={c} onClick={() => set(`${pfx}_city`, c)}
                      className={`py-2 rounded-lg text-xs font-medium border transition-all ${(form as unknown as Record<string, string>)[`${pfx}_city`] === c ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-[#374151] text-gray-400"}`}>
                      {c === "metro" ? "Metro" : "Non-Metro"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-bold text-lg mb-4">Joint Details & Goals</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Combined Monthly Expenses (₹)</label>
                <input type="number" value={form.combined_expenses} onChange={e => set("combined_expenses", +e.target.value)} className="field" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Combined Savings / Portfolio (₹)</label>
                <input type="number" value={form.combined_savings} onChange={e => set("combined_savings", +e.target.value)} className="field" />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Risk Profile</label>
              <div className="grid grid-cols-3 gap-2">
                {["conservative","moderate","aggressive"].map(r => (
                  <button key={r} onClick={() => set("risk_profile", r)}
                    className={`py-2 rounded-lg text-xs font-medium border transition-all ${form.risk_profile === r ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-[#374151] text-gray-400"}`}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            {/* Home loan */}
            <div className="flex items-center justify-between bg-[#1f2937] rounded-xl p-4">
              <p className="text-sm font-medium">Have a Home Loan?</p>
              <button onClick={() => set("has_home_loan", !form.has_home_loan)}
                className={`w-12 h-6 rounded-full transition-colors ${form.has_home_loan ? "bg-emerald-500" : "bg-gray-700"}`}>
                <div className={`w-5 h-5 bg-white rounded-full transition-transform mx-0.5 ${form.has_home_loan ? "translate-x-6" : ""}`} />
              </button>
            </div>
            {/* Joint Goals */}
            <div>
              <p className="text-xs text-gray-400 mb-2">Joint Goals</p>
              {goals.map((g, i) => (
                <div key={i} className="flex items-center justify-between bg-[#1f2937] rounded-lg p-2 mb-2 text-xs">
                  <span>{g.name} — {fmt(g.amount)} in {g.years} yrs</span>
                  <button onClick={() => setGoals(g => g.filter((_, idx) => idx !== i))} className="text-red-400">✕</button>
                </div>
              ))}
              <div className="bg-[#1f2937] rounded-xl p-3 space-y-2">
                <input placeholder="Goal (e.g. Child Education)" value={newGoal.name} onChange={e => setNewGoal(g => ({ ...g, name: e.target.value }))} className="field" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" placeholder="Amount" value={newGoal.amount} onChange={e => setNewGoal(g => ({ ...g, amount: +e.target.value }))} className="field" />
                  <input type="number" placeholder="Years" value={newGoal.years} onChange={e => setNewGoal(g => ({ ...g, years: +e.target.value }))} className="field" />
                </div>
                <button onClick={addGoal} className="btn-secondary w-full">+ Add Goal</button>
              </div>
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
                  Optimising for both...
                </span>
              ) : "Generate Joint Plan →"}
            </button>
          )}
        </div>
        {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
      </div>
    </div>
  );
}
