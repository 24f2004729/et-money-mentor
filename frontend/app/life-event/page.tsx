"use client";
import { useState } from "react";
import { api, fmt } from "@/lib/api";
import { DonutChart, NetWorthBars, MilestoneTimeline } from "@/components/Charts";
import { DemoPresetBar } from "@/components/DemoPresetBar";

const EVENTS = [
  { key: "bonus",        emoji: "💰", label: "Got a Bonus",        desc: "Lump sum from employer" },
  { key: "marriage",     emoji: "💍", label: "Getting Married",    desc: "Joint financial planning" },
  { key: "new_baby",     emoji: "👶", label: "New Baby",           desc: "Child financial planning" },
  { key: "inheritance",  emoji: "🏛️",  label: "Inheritance",       desc: "Received assets/money" },
  { key: "job_loss",     emoji: "📉", label: "Job Loss",           desc: "Sudden income loss" },
  { key: "home_purchase",emoji: "🏠", label: "Buying a Home",      desc: "Down payment & loan planning" },
];

const CAT_COLOR: Record<string, string> = {
  invest:    "#10b981",
  insurance: "#6366f1",
  debt:      "#ef4444",
  emergency: "#f59e0b",
  tax:       "#8b5cf6",
  lifestyle: "#06b6d4",
};

interface LifeEventResult {
  event_summary: string;
  immediate_actions: { priority: number; action: string; amount: number; reason: string; category: string }[];
  allocation_plan: { bucket: string; amount: number; percentage: number; instrument: string; timeline: string; reason: string }[];
  insurance_checklist: { type: string; action: string; recommended_cover: string; urgency: string }[];
  tax_optimisation: { move: string; section: string; potential_saving: number; instrument: string }[];
  mistakes_to_avoid: string[];
  "12_month_milestones": { month: number; target: string; amount: number }[];
  net_worth_impact: { current_estimate: number; projected_1yr: number; projected_5yr: number };
  summary: string;
}

export default function LifeEventPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LifeEventResult | null>(null);
  const [error, setError] = useState("");
  const [activePreset, setActivePreset] = useState<string>("");

  const DEFAULT_LIFE = {
    event_type: "",
    age: 30,
    monthly_income: 80000,
    monthly_expenses: 50000,
    current_savings: 500000,
    event_amount: 500000,
    risk_profile: "moderate",
    tax_regime: "new",
    existing_loans: 0,
    has_emergency_fund: false,
    dependents: 0,
    event_details: "",
  };

  const applyLifePreset = (id: string) => {
    setActivePreset(id);
    setError("");
    if (id === "bonus") {
      setForm({
        event_type: "bonus",
        age: 29,
        monthly_income: 150000,
        monthly_expenses: 72000,
        current_savings: 850000,
        event_amount: 1200000,
        risk_profile: "aggressive",
        tax_regime: "new",
        existing_loans: 450000,
        has_emergency_fund: false,
        dependents: 1,
        event_details: "Annual performance bonus of ₹12L. Considering clearing car loan vs investing.",
      });
      setStep(1);
    } else if (id === "home") {
      setForm({
        event_type: "home_purchase",
        age: 33,
        monthly_income: 220000,
        monthly_expenses: 98000,
        current_savings: 2800000,
        event_amount: 8500000,
        risk_profile: "moderate",
        tax_regime: "old",
        existing_loans: 0,
        has_emergency_fund: true,
        dependents: 2,
        event_details: "Planning a ₹85L apartment purchase in Pune within 12 months.",
      });
      setStep(1);
    }
  };

  const [form, setForm] = useState({
    event_type: "",
    age: 30,
    monthly_income: 80000,
    monthly_expenses: 50000,
    current_savings: 500000,
    event_amount: 500000,
    risk_profile: "moderate",
    tax_regime: "new",
    existing_loans: 0,
    has_emergency_fund: false,
    dependents: 0,
    event_details: "",
  });

  const set = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true); setError("");
    try {
      const data = await api.lifeEvent(form) as LifeEventResult;
      setResult(data);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : "Error"); }
    finally { setLoading(false); }
  };

  if (result) {
    const alloc = result.allocation_plan || [];
    const allocSlices = alloc.map((a, i) => ({
      label: a.bucket,
      value: a.amount || a.percentage || 1,
      color: Object.values(CAT_COLOR)[i % Object.values(CAT_COLOR).length],
    }));
    const milestones = result["12_month_milestones"] || [];

    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-4xl">{EVENTS.find(e => e.key === form.event_type)?.emoji}</span>
          <div>
            <h1 className="text-3xl font-extrabold">{EVENTS.find(e => e.key === form.event_type)?.label} Plan</h1>
            <p className="text-gray-400 text-sm">{result.event_summary}</p>
          </div>
        </div>

        {/* Net Worth Projection */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">📈 Net Worth Impact</h2>
          <NetWorthBars bars={[
            { label: "Today",   value: result.net_worth_impact.current_estimate, color: "#374151" },
            { label: "1 Year",  value: result.net_worth_impact.projected_1yr,    color: "#10b981" },
            { label: "5 Years", value: result.net_worth_impact.projected_5yr,    color: "#f59e0b" },
          ]} />
        </div>

        {/* Immediate Actions + Allocation */}
        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          {/* Immediate actions */}
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-4">⚡ Immediate Actions (30 days)</h2>
            <div className="space-y-3">
              {result.immediate_actions.sort((a, b) => a.priority - b.priority).map((a, i) => (
                <div key={i} className="flex gap-3 items-start bg-[#1f2937] rounded-xl p-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: CAT_COLOR[a.category] ?? "#10b981" }}>
                    {a.priority}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white">{a.action}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-gray-400">{a.reason}</p>
                      {a.amount > 0 && <span className="text-xs font-bold text-emerald-400 ml-2 flex-shrink-0">{fmt(a.amount)}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Allocation donut */}
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-4">💸 Fund Allocation</h2>
            {allocSlices.length > 0 && <DonutChart slices={allocSlices} size={160} />}
            <div className="space-y-2 mt-4">
              {alloc.map((a, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: allocSlices[i]?.color }} />
                    <span className="text-gray-300">{a.bucket}</span>
                  </div>
                  <span className="text-white font-medium">{fmt(a.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 12-Month Timeline */}
        {milestones.length > 0 && (
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
            <h2 className="font-bold mb-5">🗓️ 12-Month Action Timeline</h2>
            <MilestoneTimeline items={milestones} />
          </div>
        )}

        {/* Insurance + Tax */}
        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-3">🛡️ Insurance Checklist</h2>
            <div className="space-y-2">
              {result.insurance_checklist.map((ins, i) => (
                <div key={i} className="flex items-center justify-between bg-[#1f2937] rounded-lg p-3 text-xs">
                  <div>
                    <span className="font-medium capitalize text-white">{ins.type} Insurance</span>
                    <p className="text-gray-400">{ins.recommended_cover}</p>
                  </div>
                  <span className={`font-bold uppercase px-2 py-0.5 rounded border text-xs ${ins.urgency === "immediate" ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-amber-400 border-amber-500/30 bg-amber-500/10"}`}>
                    {ins.action}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-3">🧾 Tax Moves</h2>
            <div className="space-y-2">
              {result.tax_optimisation.map((t, i) => (
                <div key={i} className="bg-[#1f2937] rounded-lg p-3 text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-white">{t.section}</span>
                    <span className="text-emerald-400 font-bold">{fmt(t.potential_saving)} saved</span>
                  </div>
                  <p className="text-gray-400">{t.move}</p>
                  <p className="text-blue-400 mt-0.5">Invest in: {t.instrument}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mistakes to avoid */}
        <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-3 text-red-400">⚠️ Common Mistakes to Avoid</h2>
          <ul className="space-y-2">
            {result.mistakes_to_avoid.map((m, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-red-400 flex-shrink-0">✗</span>{m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gradient-to-r from-emerald-500/10 to-amber-500/5 border border-emerald-500/20 rounded-2xl p-5 mb-6">
          <p className="text-gray-300 text-sm leading-relaxed">{result.summary}</p>
        </div>
        <button onClick={() => { setResult(null); setStep(0); }} className="btn-secondary">← New Event</button>
      </div>
    );
  }

  const STEPS = ["Pick Event", "Your Profile", "Details"];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-1">Life Event Advisor</h1>
      <p className="text-gray-400 text-sm mb-6">Personalised financial guidance for life's big moments</p>

      <DemoPresetBar
        presets={[
          { id: "bonus", label: "₹12L Bonus + Car Loan", subtitle: "Age 29 · no emergency fund yet" },
          { id: "home", label: "Buying ₹85L First Home", subtitle: "Age 33 · ₹28L saved for down payment" },
        ]}
        activeId={activePreset}
        onSelect={applyLifePreset}
        onReset={() => { setForm(DEFAULT_LIFE); setActivePreset(""); setStep(0); setError(""); }}
        onRunNow={form.event_type ? handleSubmit : undefined}
        loading={loading}
      />

      {/* Step indicator */}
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
        {/* Step 0: Event Selection */}
        {step === 0 && (
          <div>
            <h2 className="font-bold text-lg mb-4">What life event are you planning for?</h2>
            <div className="grid grid-cols-2 gap-3">
              {EVENTS.map(ev => (
                <button key={ev.key} onClick={() => { set("event_type", ev.key); setStep(1); }}
                  className={`p-4 rounded-xl border text-left transition-all card-lift ${form.event_type === ev.key ? "border-emerald-500 bg-emerald-500/10" : "border-[#374151] hover:border-[#4b5563]"}`}>
                  <div className="text-2xl mb-2">{ev.emoji}</div>
                  <p className="font-semibold text-sm">{ev.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{ev.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Profile */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Your Financial Profile</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k: "age", label: "Your Age" },
                { k: "monthly_income", label: "Monthly Income (₹)" },
                { k: "monthly_expenses", label: "Monthly Expenses (₹)" },
                { k: "current_savings", label: "Current Savings (₹)" },
                { k: "event_amount", label: "Event Amount (₹) — bonus/inheritance/etc" },
                { k: "existing_loans", label: "Total Existing Loans (₹)" },
                { k: "dependents", label: "Number of Dependents" },
              ].map(f => (
                <div key={f.k} className={f.k === "event_amount" ? "col-span-2" : ""}>
                  <label className="text-xs text-gray-400 mb-1 block">{f.label}</label>
                  <input type="number" value={(form as unknown as Record<string, number>)[f.k]} onChange={e => set(f.k, +e.target.value)} className="field" />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between bg-[#1f2937] rounded-xl p-4">
              <p className="text-sm font-medium">Have Emergency Fund?</p>
              <button onClick={() => set("has_emergency_fund", !form.has_emergency_fund)}
                className={`w-12 h-6 rounded-full transition-colors ${form.has_emergency_fund ? "bg-emerald-500" : "bg-gray-700"}`}>
                <div className={`w-5 h-5 bg-white rounded-full transition-transform mx-0.5 ${form.has_emergency_fund ? "translate-x-6" : ""}`} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Risk & Additional Details</h2>
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Risk Profile</label>
              <div className="grid grid-cols-3 gap-2">
                {["conservative","moderate","aggressive"].map(r => (
                  <button key={r} onClick={() => set("risk_profile", r)}
                    className={`py-2.5 rounded-lg text-xs font-medium border transition-all ${form.risk_profile === r ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-[#374151] text-gray-400"}`}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Tax Regime</label>
              <div className="grid grid-cols-2 gap-2">
                {["old","new"].map(r => (
                  <button key={r} onClick={() => set("tax_regime", r)}
                    className={`py-2.5 rounded-lg text-xs font-medium border transition-all ${form.tax_regime === r ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-[#374151] text-gray-400"}`}>
                    {r === "old" ? "Old Regime" : "New Regime"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Anything else we should know? (optional)</label>
              <textarea value={form.event_details} onChange={e => set("event_details", e.target.value)} rows={3}
                placeholder="E.g. I have a ₹20L bonus and want to pay off my car loan first..."
                className="field" />
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="btn-secondary">← Back</button>
          {step < 2 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={step === 0 && !form.event_type} className="btn-primary">Next →</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Building your plan...
                </span>
              ) : "Get My Event Plan →"}
            </button>
          )}
        </div>
        {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
      </div>
    </div>
  );
}
