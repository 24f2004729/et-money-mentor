"use client";
import { useState, useEffect } from "react";
import { api, fmt } from "@/lib/api";
import { CorpusChart } from "@/components/Charts";

interface SIPResult {
  final_corpus: number; total_invested: number; total_gains: number;
  wealth_multiple: number;
  yearly_breakdown: { year: number; corpus: number; invested: number; gains: number; inflation_adjusted: number; monthly_sip_this_year: number }[];
}

export default function SIPCalculatorPage() {
  const [form, setForm] = useState({ monthly_sip: 10000, annual_return_pct: 12, years: 15, step_up_pct: 10, inflation_pct: 6 });
  const [result, setResult] = useState<SIPResult | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: number) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try { const data = await api.sipCalculator(form) as SIPResult; setResult(data); }
      catch { /* ignore */ }
      finally { setLoading(false); }
    }, 600);
    return () => clearTimeout(t);
  }, [form.monthly_sip, form.annual_return_pct, form.years, form.step_up_pct]);

  const PRESETS = [
    { label: "Conservative", sip: 5000, ret: 8, yrs: 20, su: 0 },
    { label: "Moderate",     sip: 10000, ret: 12, yrs: 15, su: 10 },
    { label: "Aggressive",   sip: 20000, ret: 14, yrs: 10, su: 15 },
    { label: "FIRE",         sip: 50000, ret: 12, yrs: 25, su: 10 },
  ];

  const chartData = result?.yearly_breakdown.map(d => ({ year: d.year, corpus: d.corpus, invested: d.invested })) ?? [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-1">SIP Calculator</h1>
      <p className="text-gray-400 text-sm mb-8">See your wealth grow — adjust sliders and results update instantly</p>

      {/* Presets */}
      <div className="flex flex-wrap gap-2 mb-8">
        {PRESETS.map(p => (
          <button key={p.label} onClick={() => setForm(f => ({ ...f, monthly_sip: p.sip, annual_return_pct: p.ret, years: p.yrs, step_up_pct: p.su }))}
            className="text-xs bg-[#1f2937] hover:bg-[#374151] border border-[#374151] text-gray-300 px-3 py-1.5 rounded-full transition-colors">
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 space-y-6">
          {[
            { k: "monthly_sip",       label: "Monthly SIP",        min: 500,  max: 200000, step: 500,  prefix: "₹", suffix: "" },
            { k: "annual_return_pct", label: "Expected Returns",    min: 6,    max: 20,     step: 0.5,  prefix: "", suffix: "% p.a." },
            { k: "years",             label: "Investment Period",   min: 1,    max: 40,     step: 1,    prefix: "", suffix: " years" },
            { k: "step_up_pct",       label: "Annual SIP Step-up",  min: 0,    max: 30,     step: 1,    prefix: "", suffix: "% p.a." },
          ].map(f => (
            <div key={f.k}>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-300">{f.label}</label>
                <span className="text-emerald-400 font-bold text-sm">
                  {f.prefix}{(form as unknown as Record<string, number>)[f.k].toLocaleString("en-IN")}{f.suffix}
                </span>
              </div>
              <input
                type="range"
                min={f.min} max={f.max} step={f.step}
                value={(form as unknown as Record<string, number>)[f.k]}
                onChange={e => set(f.k, +e.target.value)}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-0.5">
                <span>{f.prefix}{f.min}{f.suffix}</span>
                <span>{f.prefix}{f.max.toLocaleString("en-IN")}{f.suffix}</span>
              </div>
            </div>
          ))}

          {/* Result cards */}
          {result && (
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#1f2937]">
              {[
                { label: "Final Corpus",    val: fmt(result.final_corpus),    accent: "text-emerald-400" },
                { label: "Total Invested",  val: fmt(result.total_invested),  accent: "text-amber-400" },
                { label: "Total Gains",     val: fmt(result.total_gains),     accent: "text-blue-400" },
                { label: "Wealth Multiple", val: `${result.wealth_multiple}x`, accent: "text-violet-400" },
              ].map(m => (
                <div key={m.label} className="bg-[#1f2937] rounded-xl p-3 text-center">
                  <div className={`text-lg font-extrabold ${m.accent}`}>{m.val}</div>
                  <div className="text-gray-500 text-xs mt-0.5">{m.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Corpus Growth Over Time</h2>
            {loading && <span className="text-xs text-gray-500 animate-pulse">Calculating...</span>}
          </div>
          {chartData.length > 0 ? (
            <CorpusChart data={chartData} height={220} />
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-600 text-sm">Adjust sliders to see projection</div>
          )}

          {/* Year-by-year table (last 5 rows) */}
          {result && (
            <div className="mt-4">
              <p className="text-xs text-gray-500 mb-2">Key milestones</p>
              <div className="space-y-1">
                {[
                  result.yearly_breakdown[Math.floor(result.yearly_breakdown.length * 0.2) - 1],
                  result.yearly_breakdown[Math.floor(result.yearly_breakdown.length * 0.4) - 1],
                  result.yearly_breakdown[Math.floor(result.yearly_breakdown.length * 0.6) - 1],
                  result.yearly_breakdown[Math.floor(result.yearly_breakdown.length * 0.8) - 1],
                  result.yearly_breakdown[result.yearly_breakdown.length - 1],
                ].filter(Boolean).map((row, i) => (
                  <div key={i} className="flex justify-between items-center bg-[#1f2937] rounded-lg px-3 py-2 text-xs">
                    <span className="text-gray-400">Year {row.year}</span>
                    <span className="text-amber-400">Invested: {fmt(row.invested)}</span>
                    <span className="text-emerald-400 font-bold">Corpus: {fmt(row.corpus)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inflation-adjusted note */}
      {result && (
        <div className="mt-6 bg-[#111827] border border-[#1f2937] rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="font-semibold text-sm">Inflation Reality Check</p>
              <p className="text-gray-400 text-xs mt-1">
                Your {fmt(result.final_corpus)} corpus will be worth approximately{" "}
                <span className="text-amber-400 font-semibold">{fmt(result.yearly_breakdown[result.yearly_breakdown.length - 1]?.inflation_adjusted ?? 0)}</span>{" "}
                in today's money (at {form.inflation_pct}% inflation). Plan for this gap with step-up SIPs.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
