"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { DemoPresetBar } from "@/components/DemoPresetBar";

// ─── Types ───────────────────────────────────────────────────
interface DimResult {
  score: number;
  status: "critical" | "needs_work" | "good" | "excellent";
  insight: string;
  action: string;
}
interface HealthResult {
  overall_score: number;
  grade: string;
  dimensions: {
    emergency_preparedness: DimResult;
    insurance_coverage: DimResult;
    investment_diversification: DimResult;
    debt_health: DimResult;
    tax_efficiency: DimResult;
    retirement_readiness: DimResult;
  };
  top_3_priorities: string[];
  summary: string;
}

const DIM_LABELS: Record<string, string> = {
  emergency_preparedness:    "Emergency Fund",
  insurance_coverage:        "Insurance",
  investment_diversification:"Investments",
  debt_health:               "Debt Health",
  tax_efficiency:            "Tax",
  retirement_readiness:      "Retirement",
};

const STATUS_COLOR: Record<string, string> = {
  critical:   "text-red-400",
  needs_work: "text-amber-400",
  good:       "text-blue-400",
  excellent:  "text-emerald-400",
};
const STATUS_BG: Record<string, string> = {
  critical:   "bg-red-400",
  needs_work: "bg-amber-400",
  good:       "bg-blue-400",
  excellent:  "bg-emerald-400",
};

// ─── Radar Chart ─────────────────────────────────────────────
function RadarChart({ scores }: { scores: number[] }) {
  const cx = 160, cy = 160, r = 110;
  const labels = ["Emergency","Insurance","Investments","Debt","Tax","Retirement"];
  const angles = labels.map((_, i) => (Math.PI / 2) - (2 * Math.PI * i) / 6);

  const gridCircles = [25, 50, 75, 100];

  const pts = (vals: number[], scale: number = 1) =>
    vals.map((v, i) => {
      const a = angles[i];
      const d = (v / 100) * r * scale;
      return `${cx + d * Math.cos(a)},${cy - d * Math.sin(a)}`;
    }).join(" ");

  const axisPts = angles.map(a => ({
    x: cx + r * Math.cos(a),
    y: cy - r * Math.sin(a),
  }));

  const labelPts = angles.map((a, i) => ({
    x: cx + (r + 22) * Math.cos(a),
    y: cy - (r + 22) * Math.sin(a),
    label: labels[i],
    score: scores[i],
  }));

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-xs mx-auto">
      {/* Grid circles */}
      {gridCircles.map(g => (
        <polygon
          key={g}
          points={angles.map(a => `${cx + (g / 100) * r * Math.cos(a)},${cy - (g / 100) * r * Math.sin(a)}`).join(" ")}
          fill="none"
          stroke="#1f2937"
          strokeWidth="1"
        />
      ))}

      {/* Axis lines */}
      {axisPts.map((p, i) => (
        <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#1f2937" strokeWidth="1" />
      ))}

      {/* Data polygon */}
      <polygon
        points={pts(scores)}
        fill="rgba(16,185,129,0.15)"
        stroke="#10b981"
        strokeWidth="2"
      />

      {/* Data dots */}
      {scores.map((s, i) => {
        const a = angles[i];
        const d = (s / 100) * r;
        return (
          <circle
            key={i}
            cx={cx + d * Math.cos(a)}
            cy={cy - d * Math.sin(a)}
            r="4"
            fill="#10b981"
          />
        );
      })}

      {/* Labels */}
      {labelPts.map((p, i) => (
        <g key={i}>
          <text
            x={p.x} y={p.y - 5}
            textAnchor="middle"
            fill="#9ca3af"
            fontSize="9"
            fontFamily="Inter, sans-serif"
          >
            {p.label}
          </text>
          <text
            x={p.x} y={p.y + 7}
            textAnchor="middle"
            fill="#10b981"
            fontSize="10"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            {p.score}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────
export default function HealthScorePage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HealthResult | null>(null);
  const [error, setError] = useState("");
  const [activePreset, setActivePreset] = useState<string>("");

  const DEFAULT_FORM = {
    age: 28,
    monthly_income: 80000,
    monthly_expenses: 45000,
    emergency_fund_months: 2,
    has_term_insurance: false,
    term_cover_lakhs: 0,
    has_health_insurance: false,
    health_cover_lakhs: 0,
    total_investments: 150000,
    investment_types: [] as string[],
    total_debt: 0,
    emi_amount: 0,
    tax_regime: "new",
    tax_saving_investments: 0,
    has_retirement_plan: false,
    retirement_corpus: 0,
  };

  const applyHealthPreset = (id: string) => {
    setActivePreset(id);
    setError("");
    if (id === "early") {
      setForm({
        age: 25,
        monthly_income: 95000,
        monthly_expenses: 52000,
        emergency_fund_months: 2.5,
        has_term_insurance: false,
        term_cover_lakhs: 0,
        has_health_insurance: true,
        health_cover_lakhs: 5,
        total_investments: 320000,
        investment_types: ["equity", "ppf"],
        total_debt: 180000,
        emi_amount: 8500,
        tax_regime: "new",
        tax_saving_investments: 40000,
        has_retirement_plan: true,
        retirement_corpus: 140000,
      });
    } else if (id === "family") {
      setForm({
        age: 36,
        monthly_income: 240000,
        monthly_expenses: 135000,
        emergency_fund_months: 7,
        has_term_insurance: true,
        term_cover_lakhs: 200,
        has_health_insurance: true,
        health_cover_lakhs: 20,
        total_investments: 4200000,
        investment_types: ["equity", "debt", "gold", "ppf"],
        total_debt: 2800000,
        emi_amount: 42000,
        tax_regime: "old",
        tax_saving_investments: 200000,
        has_retirement_plan: true,
        retirement_corpus: 2600000,
      });
    }
  };

  const [form, setForm] = useState({
    age: 28,
    monthly_income: 80000,
    monthly_expenses: 45000,
    emergency_fund_months: 2,
    has_term_insurance: false,
    term_cover_lakhs: 0,
    has_health_insurance: false,
    health_cover_lakhs: 0,
    total_investments: 150000,
    investment_types: [] as string[],
    total_debt: 0,
    emi_amount: 0,
    tax_regime: "new",
    tax_saving_investments: 0,
    has_retirement_plan: false,
    retirement_corpus: 0,
  });

  const set = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }));

  const toggleInvType = (t: string) =>
    set("investment_types", form.investment_types.includes(t)
      ? form.investment_types.filter(x => x !== t)
      : [...form.investment_types, t]);

  const STEPS = ["Basics", "Insurance", "Investments", "Debt & Tax"];

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.healthScore(form) as HealthResult;
      setResult(data);
      setStep(5);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const dimKeys = Object.keys(DIM_LABELS) as Array<keyof typeof DIM_LABELS>;

  // Results view
  if (result) {
    const scores = dimKeys.map(k => result.dimensions[k as keyof typeof result.dimensions].score);
    const gradeColor = result.overall_score >= 80 ? "text-emerald-400" : result.overall_score >= 60 ? "text-amber-400" : "text-red-400";

    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-extrabold mb-1">Your Money Health Score</h1>
        <p className="text-gray-400 text-sm mb-8">Based on your inputs — personalised to your financial situation</p>

        <div className="grid sm:grid-cols-3 gap-6 mb-8">
          {/* Score circle */}
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 flex flex-col items-center justify-center">
            <div className={`text-6xl font-extrabold ${gradeColor}`}>{result.overall_score}</div>
            <div className="text-gray-400 text-sm mt-1">out of 100</div>
            <div className={`text-4xl font-bold mt-3 ${gradeColor}`}>{result.grade}</div>
            <div className="text-gray-500 text-xs mt-1">Overall Grade</div>
          </div>

          {/* Radar chart */}
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-4 sm:col-span-2">
            <RadarChart scores={scores} />
          </div>
        </div>

        {/* Dimensions */}
        <h2 className="text-lg font-bold mb-4">Dimension Breakdown</h2>
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {dimKeys.map(k => {
            const d = result.dimensions[k as keyof typeof result.dimensions];
            return (
              <div key={k} className="bg-[#111827] border border-[#1f2937] rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-sm">{DIM_LABELS[k]}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLOR[d.status]} bg-[#1f2937]`}>
                    {d.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="h-2 bg-[#1f2937] rounded-full mb-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${STATUS_BG[d.status]}`}
                    style={{ width: `${d.score}%`, transition: "width 1s ease" }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500 mb-3">
                  <span>Score</span>
                  <span className="font-bold text-white">{d.score}/100</span>
                </div>
                <p className="text-gray-400 text-xs mb-2">{d.insight}</p>
                <div className="flex items-start gap-2 mt-2 bg-[#1f2937] rounded-lg p-2">
                  <span className="text-emerald-400 text-xs">→</span>
                  <p className="text-emerald-400 text-xs">{d.action}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Priorities */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">🎯 Your Top 3 Priorities</h2>
          <div className="space-y-3">
            {result.top_3_priorities.map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs flex items-center justify-center font-bold flex-shrink-0">
                  {i + 1}
                </span>
                <p className="text-sm text-gray-300">{p}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gradient-to-r from-emerald-500/10 to-amber-500/5 border border-emerald-500/20 rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-2">📊 Summary</h2>
          <p className="text-gray-300 text-sm leading-relaxed">{result.summary}</p>
        </div>

        <button onClick={() => { setResult(null); setStep(0); }} className="btn-secondary">
          ← Recalculate
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-1">Money Health Score</h1>
      <p className="text-gray-400 text-sm mb-6">Get a personalised financial wellness score in 5 minutes</p>

      <DemoPresetBar
        presets={[
          { id: "early", label: "Early-Career Eng (₹11.4L)", subtitle: "Age 25 · needs term cover & emergency fund" },
          { id: "family", label: "Mid-Career Family (₹28.8L)", subtitle: "Age 36 · insured · home loan EMI" },
        ]}
        activeId={activePreset}
        onSelect={applyHealthPreset}
        onReset={() => { setForm(DEFAULT_FORM); setActivePreset(""); setStep(0); setError(""); }}
        onRunNow={handleSubmit}
        loading={loading}
      />

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
              i < step ? "step-done text-white" : i === step ? "step-active text-emerald-400" : "step-pending text-gray-600"
            }`}>
              {i < step ? "✓" : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 w-8 ${i < step ? "bg-emerald-500" : "bg-[#1f2937]"}`} />
            )}
          </div>
        ))}
        <span className="ml-2 text-xs text-gray-500">{STEPS[step]}</span>
      </div>

      <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">

        {/* Step 0: Basics */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Basic Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Age</label>
                <input type="number" value={form.age} onChange={e => set("age", +e.target.value)} className="field" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Monthly Income (₹)</label>
                <input type="number" value={form.monthly_income} onChange={e => set("monthly_income", +e.target.value)} className="field" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Monthly Expenses (₹)</label>
                <input type="number" value={form.monthly_expenses} onChange={e => set("monthly_expenses", +e.target.value)} className="field" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Emergency Fund (months)</label>
                <input type="number" step="0.5" value={form.emergency_fund_months} onChange={e => set("emergency_fund_months", +e.target.value)} className="field" />
              </div>
            </div>
            <div className="text-xs text-gray-500 bg-[#1f2937] rounded-lg p-3">
              Monthly savings: <span className="text-emerald-400 font-semibold">₹{(form.monthly_income - form.monthly_expenses).toLocaleString("en-IN")}</span>
              {" "}({((form.monthly_income - form.monthly_expenses) / form.monthly_income * 100).toFixed(1)}% savings rate)
            </div>
          </div>
        )}

        {/* Step 1: Insurance */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-bold text-lg mb-4">Insurance Coverage</h2>
            <div className="space-y-4">
              <div className="bg-[#1f2937] rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-sm">Term Life Insurance</p>
                    <p className="text-xs text-gray-500">Pure protection — not ULIP or endowment</p>
                  </div>
                  <button
                    onClick={() => set("has_term_insurance", !form.has_term_insurance)}
                    className={`w-12 h-6 rounded-full transition-colors ${form.has_term_insurance ? "bg-emerald-500" : "bg-gray-700"}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transition-transform mx-0.5 ${form.has_term_insurance ? "translate-x-6" : ""}`} />
                  </button>
                </div>
                {form.has_term_insurance && (
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Cover Amount (₹ Lakhs)</label>
                    <input type="number" value={form.term_cover_lakhs} onChange={e => set("term_cover_lakhs", +e.target.value)} className="field" />
                  </div>
                )}
              </div>

              <div className="bg-[#1f2937] rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-sm">Health Insurance</p>
                    <p className="text-xs text-gray-500">Individual / family floater policy</p>
                  </div>
                  <button
                    onClick={() => set("has_health_insurance", !form.has_health_insurance)}
                    className={`w-12 h-6 rounded-full transition-colors ${form.has_health_insurance ? "bg-emerald-500" : "bg-gray-700"}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transition-transform mx-0.5 ${form.has_health_insurance ? "translate-x-6" : ""}`} />
                  </button>
                </div>
                {form.has_health_insurance && (
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Cover Amount (₹ Lakhs)</label>
                    <input type="number" value={form.health_cover_lakhs} onChange={e => set("health_cover_lakhs", +e.target.value)} className="field" />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Investments */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Investments</h2>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Total Investment Value (₹)</label>
              <input type="number" value={form.total_investments} onChange={e => set("total_investments", +e.target.value)} className="field" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Where is your money invested? (select all)</label>
              <div className="grid grid-cols-2 gap-2">
                {["equity","debt","gold","real_estate","crypto","fd","ppf"].map(t => (
                  <button
                    key={t}
                    onClick={() => toggleInvType(t)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all text-left ${
                      form.investment_types.includes(t)
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                        : "border-[#374151] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    {t.toUpperCase().replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between bg-[#1f2937] rounded-xl p-4">
              <div>
                <p className="font-medium text-sm">Retirement Plan (EPF/NPS/PPF)?</p>
              </div>
              <button
                onClick={() => set("has_retirement_plan", !form.has_retirement_plan)}
                className={`w-12 h-6 rounded-full transition-colors ${form.has_retirement_plan ? "bg-emerald-500" : "bg-gray-700"}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform mx-0.5 ${form.has_retirement_plan ? "translate-x-6" : ""}`} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Debt & Tax */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Debt & Tax</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Total Outstanding Debt (₹)</label>
                <input type="number" value={form.total_debt} onChange={e => set("total_debt", +e.target.value)} className="field" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Total Monthly EMI (₹)</label>
                <input type="number" value={form.emi_amount} onChange={e => set("emi_amount", +e.target.value)} className="field" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">80C / Tax-saving (₹/yr)</label>
                <input type="number" value={form.tax_saving_investments} onChange={e => set("tax_saving_investments", +e.target.value)} className="field" />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Tax Regime</label>
              <div className="grid grid-cols-2 gap-2">
                {["old","new"].map(r => (
                  <button
                    key={r}
                    onClick={() => set("tax_regime", r)}
                    className={`py-2.5 rounded-lg text-sm font-medium border transition-all ${
                      form.tax_regime === r
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                        : "border-[#374151] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    {r.charAt(0).toUpperCase() + r.slice(1)} Regime
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="btn-secondary"
          >
            ← Back
          </button>

          {step < 3 ? (
            <button onClick={() => setStep(s => s + 1)} className="btn-primary">
              Next →
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analysing...
                </span>
              ) : "Get My Score →"}
            </button>
          )}
        </div>

        {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
      </div>
    </div>
  );
}
