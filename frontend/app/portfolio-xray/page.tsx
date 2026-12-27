"use client";
import { useState } from "react";
import { api, fmt } from "@/lib/api";
import { DonutChart, HBarChart } from "@/components/Charts";
import { DemoPresetBar } from "@/components/DemoPresetBar";

interface Fund { name: string; category: string; invested: number; current_value: number; returns_pct: number; estimated_expense_ratio: number; overlap_with: string; }
interface PortfolioResult {
  total_invested: number; current_value: number; absolute_return_pct: number; estimated_xirr_pct: number;
  funds: Fund[];
  allocation: { equity_pct: number; debt_pct: number; hybrid_pct: number };
  risks: { overlap_level: string; concentration_risk: string; overlap_explanation: string };
  annual_expense_drag_inr: number; benchmark_alpha: string;
  recommendations: { action: string; fund: string; reason: string; priority: string }[];
  rebalancing_plan: string; summary: string;
}

const ACTION_COLOR: Record<string, string> = {
  BUY: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  SELL: "text-red-400 bg-red-500/10 border-red-500/30",
  SWITCH: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  HOLD: "text-blue-400 bg-blue-500/10 border-blue-500/30",
};

const SAMPLE = `Mirae Asset Large Cap Fund - Direct Growth
Invested: 50000  Current Value: 68500  Units: 1245.23
Date of Investment: 15-Jan-2023

Axis Midcap Fund - Direct Growth
Invested: 30000  Current Value: 39800  Units: 542.10
Date of Investment: 10-Mar-2023

HDFC Index Fund Nifty 50 - Direct Growth
Invested: 40000  Current Value: 51200  Units: 876.50
Date of Investment: 05-Jun-2023

Parag Parikh Flexi Cap Fund - Direct Growth
Invested: 25000  Current Value: 31500  Units: 234.80
Date of Investment: 20-Aug-2023

ICICI Prudential Nifty Next 50 Index Fund
Invested: 20000  Current Value: 24100  Units: 189.20
Date of Investment: 12-Oct-2023`;

const OVERLAP_SAMPLE = `SBI Bluechip Fund - Regular Growth
Invested: 60000  Current Value: 72400  Units: 912.30
Date of Investment: 10-Feb-2023

HDFC Top 100 Fund - Regular Growth
Invested: 55000  Current Value: 66900  Units: 618.45
Date of Investment: 14-May-2023

ICICI Prudential Bluechip Fund - Regular Growth
Invested: 50000  Current Value: 61800  Units: 684.20
Date of Investment: 02-Sep-2023

Axis Bluechip Fund - Regular Growth
Invested: 45000  Current Value: 50100  Units: 810.60
Date of Investment: 18-Nov-2023`;

export default function PortfolioXRayPage() {
  const [cams, setCams] = useState("");
  const [risk, setRisk] = useState("moderate");
  const [activePreset, setActivePreset] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PortfolioResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!cams.trim()) { setError("Please paste your CAMS/KFintech statement"); return; }
    setLoading(true); setError("");
    try {
      const data = await api.portfolioXray({ cams_text: cams, risk_profile: risk }) as PortfolioResult;
      setResult(data);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : "Error"); }
    finally { setLoading(false); }
  };

  if (result) {
    const gain = result.current_value - result.total_invested;
    const gainPct = result.absolute_return_pct;
    const allocationSlices = [
      { label: "Equity",  value: result.allocation.equity_pct,  color: "#10b981" },
      { label: "Debt",    value: result.allocation.debt_pct,    color: "#6366f1" },
      { label: "Hybrid",  value: result.allocation.hybrid_pct,  color: "#f59e0b" },
    ].filter(s => s.value > 0);

    const fundBars = result.funds.map(f => ({
      label: f.name.length > 28 ? f.name.slice(0, 28) + "…" : f.name,
      value: f.returns_pct,
      max: Math.max(...result.funds.map(x => Math.abs(x.returns_pct)), 30),
      color: f.returns_pct >= 0 ? "#10b981" : "#ef4444",
      suffix: "%",
    }));

    const riskColor = { low: "text-emerald-400", medium: "text-amber-400", high: "text-red-400" };

    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-extrabold mb-1">MF Portfolio X-Ray</h1>
        <p className="text-gray-400 text-sm mb-8">Complete portfolio analysis powered by AI</p>

        {/* Hero metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Invested",   value: fmt(result.total_invested),  accent: "text-white" },
            { label: "Current Value",    value: fmt(result.current_value),   accent: "text-emerald-400" },
            { label: "Total Gains",      value: fmt(gain),                   accent: gain >= 0 ? "text-emerald-400" : "text-red-400" },
            { label: "Est. XIRR",        value: `${result.estimated_xirr_pct?.toFixed(1)}%`, accent: "text-amber-400" },
          ].map(m => (
            <div key={m.label} className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 text-center">
              <div className={`text-xl font-extrabold ${m.accent}`}>{m.value}</div>
              <div className="text-gray-500 text-xs mt-1">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Allocation + Risks */}
        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-4">Portfolio Allocation</h2>
            <DonutChart slices={allocationSlices} size={180} />
          </div>
          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            <h2 className="font-bold mb-4">Risk Indicators</h2>
            <div className="space-y-4">
              {[
                { label: "Overlap Risk",       val: result.risks.overlap_level },
                { label: "Concentration Risk", val: result.risks.concentration_risk },
                { label: "Benchmark",          val: result.benchmark_alpha },
              ].map((r, i) => (
                <div key={i} className="flex items-center justify-between bg-[#1f2937] rounded-lg px-3 py-2">
                  <span className="text-sm text-gray-400">{r.label}</span>
                  <span className={`text-xs font-bold uppercase ${(riskColor as Record<string,string>)[r.val] ?? "text-blue-400"}`}>{r.val}</span>
                </div>
              ))}
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                <p className="text-xs text-amber-300">⚠️ {result.risks.overlap_explanation}</p>
              </div>
              <div className="flex justify-between text-xs text-gray-400 bg-[#1f2937] rounded-lg p-2">
                <span>Annual Expense Drag</span>
                <span className="text-red-400 font-semibold">{fmt(result.annual_expense_drag_inr)}/yr</span>
              </div>
            </div>
          </div>
        </div>

        {/* Fund Performance bars */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">Fund-wise Returns</h2>
          <HBarChart items={fundBars} />
        </div>

        {/* Fund table */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">Holdings Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-[#1f2937]">
                  <th className="text-left py-2">Fund</th>
                  <th className="text-right py-2">Invested</th>
                  <th className="text-right py-2">Value</th>
                  <th className="text-right py-2">Return</th>
                  <th className="text-right py-2">Exp Ratio</th>
                  <th className="text-right py-2">Overlap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2937]">
                {result.funds.map((f, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-3">
                      <p className="font-medium text-xs">{f.name}</p>
                      <p className="text-gray-500 text-xs">{f.category}</p>
                    </td>
                    <td className="text-right text-xs text-gray-400">{fmt(f.invested)}</td>
                    <td className="text-right text-xs font-medium text-white">{fmt(f.current_value)}</td>
                    <td className={`text-right text-xs font-bold ${f.returns_pct >= 0 ? "text-emerald-400" : "text-red-400"}`}>{f.returns_pct?.toFixed(1)}%</td>
                    <td className="text-right text-xs text-gray-400">{f.estimated_expense_ratio?.toFixed(2)}%</td>
                    <td className="text-right text-xs text-amber-400">{f.overlap_with === "None" ? "—" : "⚠️"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 mb-6">
          <h2 className="font-bold mb-4">AI Recommendations</h2>
          <div className="space-y-3">
            {result.recommendations.map((r, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${ACTION_COLOR[r.action] ?? "text-gray-400 bg-[#1f2937] border-[#374151]"}`}>
                <span className="text-xs font-bold px-2 py-0.5 rounded border flex-shrink-0">{r.action}</span>
                <div>
                  <p className="text-sm font-medium">{r.fund}</p>
                  <p className="text-xs opacity-80 mt-0.5">{r.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-emerald-500/10 to-amber-500/5 border border-emerald-500/20 rounded-2xl p-5 mb-6">
          <h2 className="font-bold mb-2">📋 Rebalancing Plan</h2>
          <p className="text-gray-300 text-sm">{result.rebalancing_plan}</p>
        </div>
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-5 mb-6">
          <p className="text-gray-300 text-sm">{result.summary}</p>
        </div>
        <button onClick={() => setResult(null)} className="btn-secondary">← Analyse Again</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-1">MF Portfolio X-Ray</h1>
      <p className="text-gray-400 text-sm mb-6">Paste your CAMS / KFintech statement for an instant AI analysis</p>

      <DemoPresetBar
        presets={[
          { id: "direct5", label: "5-Fund Direct Growth Sample", subtitle: "Balanced large, mid, flexi & index mix" },
          { id: "overlap4", label: "High-Overlap Regular Plans", subtitle: "4 overlapping large-cap regular funds" },
        ]}
        activeId={activePreset}
        onSelect={(id) => {
          setActivePreset(id);
          setError("");
          if (id === "direct5") { setCams(SAMPLE); setRisk("moderate"); }
          if (id === "overlap4") { setCams(OVERLAP_SAMPLE); setRisk("moderate"); }
        }}
        onReset={() => { setCams(""); setRisk("moderate"); setActivePreset(""); setError(""); }}
        onRunNow={cams.trim() ? handleSubmit : undefined}
        loading={loading}
        note="Synthetic CAMS statements for instant overlap & XIRR testing."
      />

      <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-400">Paste CAMS / KFintech Statement Text</label>
            <button onClick={() => setCams(SAMPLE)} className="text-xs text-emerald-400 hover:text-emerald-300">Use sample →</button>
          </div>
          <textarea
            value={cams}
            onChange={e => setCams(e.target.value)}
            rows={10}
            placeholder="Paste your portfolio statement here..."
            className="field font-mono text-xs"
          />
          <p className="text-xs text-gray-600 mt-1">Get your statement from camsonline.com or kfintech.com → Consolidated Account Statement</p>
        </div>

        <div>
          <label className="text-xs text-gray-400 mb-2 block">Your Risk Profile</label>
          <div className="grid grid-cols-3 gap-2">
            {["conservative","moderate","aggressive"].map(r => (
              <button key={r} onClick={() => setRisk(r)}
                className={`py-2 rounded-lg text-xs font-medium border transition-all ${risk === r ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-[#374151] text-gray-400"}`}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analysing Portfolio...
            </span>
          ) : "Run X-Ray Analysis →"}
        </button>
        {error && <p className="text-red-400 text-xs text-center">{error}</p>}
      </div>
    </div>
  );
}
