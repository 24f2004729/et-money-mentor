"use client";
import { useState } from "react";
import { api, fmt } from "@/lib/api";
import { DemoPresetBar } from "@/components/DemoPresetBar";

interface RegimeResult {
  hra_exemption?: number;
  taxable_income: number;
  income_tax: number;
  cess_4pct: number;
  total_tax_liability: number;
  effective_rate_pct: number;
}
interface TaxResult {
  old_regime: RegimeResult;
  new_regime: RegimeResult;
  better_regime: "old" | "new";
  savings_by_choosing_better: number;
  missed_deductions: {
    section: string; description: string; limit: number;
    currently_using: number; headroom: number; potential_tax_saving: number;
    recommended_instrument: string; priority: "high" | "medium" | "low";
  }[];
  tax_saving_instruments_ranked: {
    rank: number; instrument: string; section: string; max_annual: number;
    lock_in_years: number; liquidity: string; expected_return: string;
    tax_on_maturity: string; best_for: string;
  }[];
  total_additional_tax_saving_possible: number;
  action_plan: string[];
  summary: string;
}

const PRIORITY_COLOR = { high: "text-red-400 bg-red-500/10", medium: "text-amber-400 bg-amber-500/10", low: "text-blue-400 bg-blue-500/10" };

export default function TaxWizardPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TaxResult | null>(null);
  const [error, setError] = useState("");
  const [activePreset, setActivePreset] = useState<string>("");

  const DEFAULT_TAX = {
    basic_salary: 600000,
    hra: 300000,
    special_allowance: 400000,
    other_allowances: 100000,
    rent_paid: 240000,
    city_type: "metro",
    section_80c: 50000,
    section_80d: 0,
    nps_80ccd: 0,
    home_loan_interest: 0,
    other_deductions: 0,
  };

  const applyTaxPreset = (id: string) => {
    setActivePreset(id);
    setError("");
    if (id === "old_wins") {
      setForm({
        basic_salary: 1200000,
        hra: 600000,
        special_allowance: 600000,
        other_allowances: 100000,
        rent_paid: 540000,
        city_type: "metro",
        section_80c: 150000,
        section_80d: 50000,
        nps_80ccd: 50000,
        home_loan_interest: 180000,
        other_deductions: 0,
      });
    } else if (id === "new_wins") {
      setForm({
        basic_salary: 900000,
        hra: 360000,
        special_allowance: 440000,
        other_allowances: 100000,
        rent_paid: 120000,
        city_type: "non_metro",
        section_80c: 60000,
        section_80d: 15000,
        nps_80ccd: 0,
        home_loan_interest: 0,
        other_deductions: 0,
      });
    }
  };

  const [form, setForm] = useState({
    basic_salary: 600000,
    hra: 300000,
    special_allowance: 400000,
    other_allowances: 100000,
    rent_paid: 240000,
    city_type: "metro",
    section_80c: 50000,
    section_80d: 0,
    nps_80ccd: 0,
    home_loan_interest: 0,
    other_deductions: 0,
  });

  const set = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }));
  const gross = form.basic_salary + form.hra + form.special_allowance + form.other_allowances;

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.taxWizard(form) as TaxResult;
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ── Results ──
  if (result) {
    const { old_regime: old, new_regime: nw, better_regime: better } = result;
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-extrabold mb-1">Tax Analysis Report</h1>
        <p className="text-gray-400 text-sm mb-8">FY 2025-26 · Based on your salary structure</p>

        {/* Best regime banner */}
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 mb-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-emerald-400 font-bold text-lg">
                ✅ {better === "old" ? "Old Regime" : "New Regime"} saves you more
              </p>
              <p className="text-gray-300 text-sm mt-1">{result.summary}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-emerald-400">{fmt(result.savings_by_choosing_better)}</div>
              <div className="text-xs text-gray-400">annual savings</div>
            </div>
          </div>
        </div>

        {/* Regime comparison */}
        <h2 className="font-bold text-lg mb-4">Old vs New Regime</h2>
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {[
            { label: "Old Regime", data: old, best: better === "old" },
            { label: "New Regime", data: nw,  best: better === "new" },
          ].map(r => (
            <div key={r.label} className={`bg-[#111827] rounded-2xl p-5 border ${r.best ? "border-emerald-500" : "border-[#1f2937]"}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">{r.label}</h3>
                {r.best && <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-medium">Better for you</span>}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>Taxable Income</span>
                  <span className="text-white font-medium">{fmt(r.data.taxable_income)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Income Tax</span>
                  <span className="text-white font-medium">{fmt(r.data.income_tax)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Cess (4%)</span>
                  <span className="text-white font-medium">{fmt(r.data.cess_4pct)}</span>
                </div>
                <div className="border-t border-[#1f2937] pt-2 flex justify-between font-bold">
                  <span>Total Tax</span>
                  <span className={r.best ? "text-emerald-400" : "text-red-400"}>{fmt(r.data.total_tax_liability)}</span>
                </div>
                <div className="flex justify-between text-gray-400 text-xs">
                  <span>Effective Rate</span>
                  <span className="text-white">{r.data.effective_rate_pct?.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Missed deductions */}
        {result.missed_deductions.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">💰 Missed Deductions</h2>
              <span className="text-xs bg-red-500/10 text-red-400 px-3 py-1 rounded-full">
                Potential saving: {fmt(result.total_additional_tax_saving_possible)}
              </span>
            </div>
            <div className="space-y-3">
              {result.missed_deductions.map((d, i) => (
                <div key={i} className="bg-[#111827] border border-[#1f2937] rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="font-semibold text-sm">{d.section}</span>
                      <span className="text-gray-400 text-xs ml-2">{d.description}</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLOR[d.priority]}`}>
                      {d.priority.toUpperCase()}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                    <div className="bg-[#1f2937] rounded-lg p-2">
                      <div className="text-gray-500">Limit</div>
                      <div className="font-medium">{fmt(d.limit)}</div>
                    </div>
                    <div className="bg-[#1f2937] rounded-lg p-2">
                      <div className="text-gray-500">Headroom</div>
                      <div className="font-medium text-amber-400">{fmt(d.headroom)}</div>
                    </div>
                    <div className="bg-[#1f2937] rounded-lg p-2">
                      <div className="text-gray-500">Tax Saving</div>
                      <div className="font-medium text-emerald-400">{fmt(d.potential_tax_saving)}</div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">💡 Invest in: <span className="text-white">{d.recommended_instrument}</span></p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tax-saving instruments */}
        <div className="mb-8">
          <h2 className="font-bold text-lg mb-4">🏆 Tax-Saving Instruments Ranked For You</h2>
          <div className="space-y-3">
            {result.tax_saving_instruments_ranked.map((inst, i) => (
              <div key={i} className="bg-[#111827] border border-[#1f2937] rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs flex items-center justify-center font-bold">{inst.rank}</span>
                  <span className="font-semibold text-sm">{inst.instrument}</span>
                  <span className="text-xs text-gray-500">{inst.section}</span>
                  <span className="ml-auto text-xs text-emerald-400">{inst.expected_return}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                  <div className="text-gray-400">Max: <span className="text-white">{fmt(inst.max_annual)}/yr</span></div>
                  <div className="text-gray-400">Lock-in: <span className="text-white">{inst.lock_in_years}y</span></div>
                  <div className="text-gray-400">Liquidity: <span className="text-white capitalize">{inst.liquidity}</span></div>
                </div>
                <p className="text-xs text-gray-400">{inst.best_for}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action plan */}
        <div className="bg-gradient-to-r from-emerald-500/10 to-amber-500/5 border border-emerald-500/20 rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-3">📋 Your Action Plan</h2>
          <ol className="space-y-2">
            {result.action_plan.map((a, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-300">
                <span className="text-emerald-400 flex-shrink-0 font-bold">{i + 1}.</span>{a}
              </li>
            ))}
          </ol>
        </div>

        <button onClick={() => setResult(null)} className="btn-secondary">← Recalculate</button>
      </div>
    );
  }

  // ── Form ──
  const STEPS = ["Salary Structure", "Deductions & Tax"];
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-1">Tax Wizard</h1>
      <p className="text-gray-400 text-sm mb-6">Find every rupee you're leaving on the table — FY 2025-26</p>

      <DemoPresetBar
        presets={[
          { id: "old_wins", label: "₹25L Metro + Full Deductions", subtitle: "High HRA, 80C, 80D, NPS & home loan" },
          { id: "new_wins", label: "₹18L Clean CTC (Low Deductions)", subtitle: "Shows when New Regime wins cleanly" },
        ]}
        activeId={activePreset}
        onSelect={applyTaxPreset}
        onReset={() => { setForm(DEFAULT_TAX); setActivePreset(""); setStep(0); setError(""); }}
        onRunNow={handleSubmit}
        loading={loading}
      />

      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold ${i < step ? "step-done text-white" : i === step ? "step-active text-emerald-400" : "step-pending text-gray-600"}`}>{i < step ? "✓" : i + 1}</div>
            {i < STEPS.length - 1 && <div className={`h-0.5 w-8 ${i < step ? "bg-emerald-500" : "bg-[#1f2937]"}`} />}
          </div>
        ))}
        <span className="ml-2 text-xs text-gray-500">{STEPS[step]}</span>
      </div>

      <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Annual Salary Structure</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k:"basic_salary", label:"Basic Salary (₹)" },
                { k:"hra", label:"HRA (₹)" },
                { k:"special_allowance", label:"Special Allowance (₹)" },
                { k:"other_allowances", label:"Other Allowances (₹)" },
                { k:"rent_paid", label:"Annual Rent Paid (₹)" },
              ].map(f => (
                <div key={f.k}>
                  <label className="text-xs text-gray-400 mb-1 block">{f.label}</label>
                  <input type="number" value={(form as unknown as Record<string, number>)[f.k]} onChange={e => set(f.k, +e.target.value)} className="field" />
                </div>
              ))}
              <div>
                <label className="text-xs text-gray-400 mb-2 block">City Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {["metro", "non_metro"].map(c => (
                    <button key={c} onClick={() => set("city_type", c)}
                      className={`py-2.5 rounded-lg text-xs font-medium border transition-all ${form.city_type === c ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-[#374151] text-gray-400"}`}>
                      {c === "metro" ? "Metro" : "Non-Metro"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-xs text-gray-500 bg-[#1f2937] rounded-lg p-3">
              Gross CTC: <span className="text-white font-semibold">₹{gross.toLocaleString("en-IN")}/yr</span>
              <span className="text-gray-600 ml-2">(₹{(gross / 12).toLocaleString("en-IN")}/mo)</span>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg mb-4">Current Deductions</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k:"section_80c", label:"Section 80C (₹)", max:"1,50,000" },
                { k:"section_80d", label:"Section 80D — Health Ins (₹)", max:"25,000+" },
                { k:"nps_80ccd", label:"NPS 80CCD(1B) (₹)", max:"50,000" },
                { k:"home_loan_interest", label:"Home Loan Interest 24(b) (₹)", max:"2,00,000" },
                { k:"other_deductions", label:"Other Deductions (₹)", max:"—" },
              ].map(f => (
                <div key={f.k}>
                  <label className="text-xs text-gray-400 mb-1 block">{f.label} <span className="text-gray-600">max ₹{f.max}</span></label>
                  <input type="number" value={(form as unknown as Record<string, number>)[f.k]} onChange={e => set(f.k, +e.target.value)} className="field" />
                </div>
              ))}
            </div>
            <div className="text-xs text-gray-500 bg-[#1f2937] rounded-lg p-3">
              Total deductions claimed: <span className="text-white font-semibold">₹{(form.section_80c + form.section_80d + form.nps_80ccd + form.home_loan_interest + form.other_deductions).toLocaleString("en-IN")}</span>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="btn-secondary">← Back</button>
          {step < 1 ? (
            <button onClick={() => setStep(1)} className="btn-primary">Next →</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Calculating...
                </span>
              ) : "Analyse My Tax →"}
            </button>
          )}
        </div>
        {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
      </div>
    </div>
  );
}
