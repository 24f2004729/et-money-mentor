"use client";

// ── Donut Chart ────────────────────────────────────────────────
interface DonutSlice { label: string; value: number; color: string; }
export function DonutChart({ slices, size = 200, title }: { slices: DonutSlice[]; size?: number; title?: string }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = size / 2, cy = size / 2, r = size * 0.38, inner = size * 0.24;
  let angle = -Math.PI / 2;
  const paths = slices.map(sl => {
    const sweep = (sl.value / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep), y2 = cy + r * Math.sin(angle + sweep);
    const xi1 = cx + inner * Math.cos(angle), yi1 = cy + inner * Math.sin(angle);
    const xi2 = cx + inner * Math.cos(angle + sweep), yi2 = cy + inner * Math.sin(angle + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    const d = `M ${xi1} ${yi1} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${inner} ${inner} 0 ${large} 0 ${xi1} ${yi1}`;
    angle += sweep;
    return { d, color: sl.color, label: sl.label, pct: Math.round(sl.value / total * 100) };
  });
  return (
    <div className="flex flex-col items-center gap-3">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {paths.map((p, i) => <path key={i} d={p.d} fill={p.color} opacity="0.9" />)}
        {title && (
          <>
            <text x={cx} y={cy - 6} textAnchor="middle" fill="#9ca3af" fontSize={size * 0.065} fontFamily="Inter,sans-serif">{title}</text>
            <text x={cx} y={cy + 10} textAnchor="middle" fill="#f9fafb" fontSize={size * 0.08} fontWeight="700" fontFamily="Inter,sans-serif">100%</text>
          </>
        )}
      </svg>
      <div className="flex flex-wrap gap-2 justify-center">
        {paths.map((p, i) => (
          <div key={i} className="flex items-center gap-1 text-xs text-gray-400">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: p.color }} />
            {p.label} <span className="text-white font-medium">{p.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Horizontal Bar Chart ───────────────────────────────────────
interface BarItem { label: string; value: number; max: number; color?: string; suffix?: string; }
export function HBarChart({ items, title }: { items: BarItem[]; title?: string }) {
  return (
    <div className="space-y-3">
      {title && <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{title}</p>}
      {items.map((item, i) => (
        <div key={i}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-300">{item.label}</span>
            <span className="text-white font-semibold">{item.value}{item.suffix ?? ""}</span>
          </div>
          <div className="h-2.5 bg-[#1f2937] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(100, (item.value / item.max) * 100)}%`,
                background: item.color ?? "#10b981",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Line / Area Chart ──────────────────────────────────────────
interface LinePoint { year: number; corpus: number; invested: number; }
export function CorpusChart({ data, height = 200 }: { data: LinePoint[]; height?: number }) {
  if (!data.length) return null;
  const W = 560, H = height, pad = { top: 16, right: 16, bottom: 28, left: 48 };
  const maxVal = Math.max(...data.map(d => d.corpus));
  const scX = (yr: number) => pad.left + ((yr - 1) / (data.length - 1 || 1)) * (W - pad.left - pad.right);
  const scY = (v: number) => pad.top + (1 - v / maxVal) * (H - pad.top - pad.bottom);

  const corpusPath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${scX(d.year)} ${scY(d.corpus)}`).join(" ");
  const investedPath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${scX(d.year)} ${scY(d.invested)}`).join(" ");
  const areaPath = `${corpusPath} L ${scX(data[data.length-1].year)} ${H - pad.bottom} L ${scX(1)} ${H - pad.bottom} Z`;
  const areaInvPath = `${investedPath} L ${scX(data[data.length-1].year)} ${H - pad.bottom} L ${scX(1)} ${H - pad.bottom} Z`;

  const fmt = (v: number) => v >= 1e7 ? `${(v/1e7).toFixed(0)}Cr` : v >= 1e5 ? `${(v/1e5).toFixed(0)}L` : `${(v/1e3).toFixed(0)}K`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => ({ v: maxVal * f, y: scY(maxVal * f) }));
  const xTicks = data.filter((_, i) => i % Math.ceil(data.length / 5) === 0 || i === data.length - 1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="corpusGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="investGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {yTicks.map((t, i) => (
        <g key={i}>
          <line x1={pad.left} y1={t.y} x2={W - pad.right} y2={t.y} stroke="#1f2937" strokeWidth="1" />
          <text x={pad.left - 4} y={t.y + 4} textAnchor="end" fill="#6b7280" fontSize="9" fontFamily="Inter,sans-serif">{fmt(t.v)}</text>
        </g>
      ))}
      {/* Areas */}
      <path d={areaInvPath} fill="url(#investGrad)" />
      <path d={areaPath}    fill="url(#corpusGrad)" />
      {/* Lines */}
      <path d={investedPath} fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d={corpusPath}   fill="none" stroke="#10b981" strokeWidth="2" />
      {/* X axis labels */}
      {xTicks.map((d, i) => (
        <text key={i} x={scX(d.year)} y={H - 4} textAnchor="middle" fill="#6b7280" fontSize="9" fontFamily="Inter,sans-serif">
          Yr{d.year}
        </text>
      ))}
      {/* Legend */}
      <g transform={`translate(${W - 130}, ${pad.top})`}>
        <rect width="10" height="10" rx="2" fill="#10b981" opacity="0.8" />
        <text x="14" y="9" fill="#9ca3af" fontSize="9" fontFamily="Inter,sans-serif">Corpus</text>
        <rect y="16" width="10" height="10" rx="2" fill="#f59e0b" opacity="0.8" />
        <text x="14" y="25" fill="#9ca3af" fontSize="9" fontFamily="Inter,sans-serif">Invested</text>
      </g>
    </svg>
  );
}

// ── Radar Chart ────────────────────────────────────────────────
export function RadarChart({ scores, labels }: { scores: number[]; labels: string[] }) {
  const cx = 160, cy = 160, r = 110;
  const n = labels.length;
  const angles = labels.map((_, i) => (Math.PI / 2) - (2 * Math.PI * i) / n);
  const gridLevels = [25, 50, 75, 100];

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-xs mx-auto">
      {gridLevels.map(g => (
        <polygon
          key={g}
          points={angles.map(a => `${cx + (g/100)*r*Math.cos(a)},${cy - (g/100)*r*Math.sin(a)}`).join(" ")}
          fill="none" stroke="#1f2937" strokeWidth="1"
        />
      ))}
      {angles.map((a, i) => (
        <line key={i} x1={cx} y1={cy} x2={cx + r*Math.cos(a)} y2={cy - r*Math.sin(a)} stroke="#1f2937" strokeWidth="1" />
      ))}
      <polygon
        points={scores.map((s, i) => `${cx + (s/100)*r*Math.cos(angles[i])},${cy - (s/100)*r*Math.sin(angles[i])}`).join(" ")}
        fill="rgba(16,185,129,0.15)" stroke="#10b981" strokeWidth="2"
      />
      {scores.map((s, i) => {
        const a = angles[i], d = (s/100)*r;
        return <circle key={i} cx={cx + d*Math.cos(a)} cy={cy - d*Math.sin(a)} r="4" fill="#10b981" />;
      })}
      {angles.map((a, i) => (
        <g key={i}>
          <text x={cx + (r+22)*Math.cos(a)} y={cy - (r+22)*Math.sin(a) - 4} textAnchor="middle" fill="#9ca3af" fontSize="9" fontFamily="Inter,sans-serif">{labels[i]}</text>
          <text x={cx + (r+22)*Math.cos(a)} y={cy - (r+22)*Math.sin(a) + 8} textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="600" fontFamily="Inter,sans-serif">{scores[i]}</text>
        </g>
      ))}
    </svg>
  );
}

// ── Stacked Bar (Tax Comparison) ───────────────────────────────
interface TaxBar { label: string; tax: number; savings: number; }
export function TaxCompareBar({ bars, maxVal }: { bars: TaxBar[]; maxVal: number }) {
  return (
    <div className="space-y-4">
      {bars.map((b, i) => (
        <div key={i}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-300 font-medium">{b.label}</span>
            <span className="text-white font-bold">₹{b.tax.toLocaleString("en-IN")}</span>
          </div>
          <div className="h-8 bg-[#1f2937] rounded-lg overflow-hidden flex">
            <div className="h-full bg-red-500/70 flex items-center justify-center text-xs text-white font-medium transition-all duration-700"
              style={{ width: `${(b.tax / maxVal) * 100}%` }}>
              {b.tax > maxVal * 0.15 ? "Tax" : ""}
            </div>
          </div>
        </div>
      ))}
      <div className="flex gap-3 mt-2">
        <div className="flex items-center gap-1 text-xs text-gray-400"><span className="w-2.5 h-2.5 bg-red-500/70 rounded-sm inline-block"/>Tax Liability</div>
      </div>
    </div>
  );
}

// ── Net Worth Projection Bar ───────────────────────────────────
interface NWBar { label: string; value: number; color: string; }
export function NetWorthBars({ bars }: { bars: NWBar[] }) {
  const max = Math.max(...bars.map(b => b.value));
  const fmt = (v: number) => v >= 1e7 ? `₹${(v/1e7).toFixed(1)}Cr` : `₹${(v/1e5).toFixed(0)}L`;
  return (
    <div className="flex items-end gap-4 h-36 px-2">
      {bars.map((b, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-xs font-bold text-white">{fmt(b.value)}</span>
          <div className="w-full rounded-t-lg transition-all duration-700" style={{ height: `${(b.value / max) * 110}px`, background: b.color }} />
          <span className="text-xs text-gray-400 text-center">{b.label}</span>
        </div>
      ))}
    </div>
  );
}

// ── Action Priority Timeline ───────────────────────────────────
interface TimelineItem { month: number; target: string; amount: number; }
export function MilestoneTimeline({ items }: { items: TimelineItem[] }) {
  const fmt = (v: number) => v >= 1e7 ? `₹${(v/1e7).toFixed(1)}Cr` : v >= 1e5 ? `₹${(v/1e5).toFixed(0)}L` : `₹${(v/1000).toFixed(0)}K`;
  const colors = ["#10b981","#f59e0b","#6366f1","#ec4899"];
  return (
    <div className="relative pl-6">
      <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500 via-amber-500 to-purple-500 opacity-40" />
      <div className="space-y-4">
        {items.map((m, i) => (
          <div key={i} className="relative flex items-start gap-3">
            <div className="absolute -left-5 w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ borderColor: colors[i % 4], background: "#0a0e1a" }}>
              {m.month}
            </div>
            <div className="bg-[#1f2937] rounded-xl p-3 flex-1">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-200">{m.target}</p>
                {m.amount > 0 && <span className="text-xs font-bold ml-2 flex-shrink-0" style={{ color: colors[i % 4] }}>{fmt(m.amount)}</span>}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Month {m.month}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Split Bar (Couple) ─────────────────────────────────────────
export function SplitBar({ p1Label, p1Val, p2Label, p2Val, color1 = "#10b981", color2 = "#6366f1" }: {
  p1Label: string; p1Val: number; p2Label: string; p2Val: number; color1?: string; color2?: string;
}) {
  const total = p1Val + p2Val || 1;
  const p1Pct = Math.round(p1Val / total * 100);
  const fmt = (v: number) => v >= 1e5 ? `₹${(v/1e5).toFixed(1)}L` : `₹${(v/1000).toFixed(0)}K`;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span style={{ color: color1 }} className="font-medium">{p1Label}: {fmt(p1Val)}</span>
        <span style={{ color: color2 }} className="font-medium">{p2Label}: {fmt(p2Val)}</span>
      </div>
      <div className="h-5 rounded-full overflow-hidden flex">
        <div className="h-full transition-all duration-700 flex items-center justify-center text-xs text-white font-bold" style={{ width: `${p1Pct}%`, background: color1 }}>
          {p1Pct > 15 ? `${p1Pct}%` : ""}
        </div>
        <div className="h-full flex-1 flex items-center justify-center text-xs text-white font-bold" style={{ background: color2 }}>
          {100 - p1Pct > 15 ? `${100 - p1Pct}%` : ""}
        </div>
      </div>
    </div>
  );
}
