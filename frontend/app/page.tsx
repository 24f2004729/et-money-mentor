import Link from "next/link";
import React from "react";

function FeatureIcon({ name }: { name: string }) {
  const cls = "w-5 h-5";
  switch (name) {
    case "health":
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l2-7 4 14 2-7h6" /></svg>;
    case "fire":
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3c.5 4-3 6-3 10a5 5 0 0010 0c0-3-2-5-2-7-1 2-2 2.5-3 2.5 1-2 0-4.5-2-5.5z" /></svg>;
    case "tax":
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zm3 5h6m-6 4h6m-6 4h4" /></svg>;
    case "xray":
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M11 3a8 8 0 105.3 14l4.2 4.2m-9.5-11v4m-2-2h4" /></svg>;
    case "event":
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3M3 12h3m12 0h3m-2.6-6.4l-2.1 2.1m-8.6 8.6l-2.1 2.1m0-12.8l2.1 2.1m8.6 8.6l2.1 2.1M12 9a3 3 0 100 6 3 3 0 000-6z" /></svg>;
    case "couple":
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 11a3 3 0 100-6 3 3 0 000 6zM8 11a3 3 0 100-6 3 3 0 000 6zm8 2c2.8 0 5 1.8 5 4v2h-6m-7-6c-2.8 0-5 1.8-5 4v2h10v-2c0-2.2-2.2-4-5-4z" /></svg>;
    case "sip":
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 8-8m0 0h-5m5 0v5" /></svg>;
    default:
      return <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h8m-8 4h5m-9 6l2.5-2.5H19a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v14z" /></svg>;
  }
}

const FEATURES = [
  { href: "/health-score",   icon: "health", title: "Money Health Score",     subtitle: "6-dimension wellness check",          tag: "5 min",   accent: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", desc: "Score emergency fund, insurance, investments, debt, tax, and retirement with a radar chart." },
  { href: "/fire-planner",   icon: "fire",   title: "FIRE Path Planner",      subtitle: "Month-by-month FIRE roadmap",         tag: "10 min",  accent: "bg-amber-500/15 text-amber-300 border-amber-500/30",       desc: "Exact SIP amounts, asset allocation, and year-by-year milestones to retire on your terms." },
  { href: "/tax-wizard",     icon: "tax",    title: "Tax Wizard",             subtitle: "Old vs New regime comparison",        tag: "7 min",   accent: "bg-violet-500/15 text-violet-300 border-violet-500/30",    desc: "Compare regimes side by side, spot missed deductions, and rank tax-saving instruments." },
  { href: "/portfolio-xray", icon: "xray",   title: "MF Portfolio X-Ray",     subtitle: "Paste CAMS -> instant analysis",      tag: "2 min",   accent: "bg-sky-500/15 text-sky-300 border-sky-500/30",             desc: "XIRR, overlap detection, expense drag, benchmark comparison, and rebalancing guidance." },
  { href: "/life-event",     icon: "event",  title: "Life Event Advisor",     subtitle: "Bonus, marriage, baby, home",         tag: "8 min",   accent: "bg-rose-500/15 text-rose-300 border-rose-500/30",          desc: "Tailored financial action plan for major milestones with a 12-month execution timeline." },
  { href: "/couple-planner", icon: "couple", title: "Couple's Money Planner", subtitle: "Joint finance optimization",          tag: "10 min",  accent: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",    desc: "Coordinate HRA splits, NPS allocations, joint SIP targets, and combined net worth projections." },
  { href: "/sip-calculator", icon: "sip",    title: "SIP Calculator",         subtitle: "Live corpus growth curves",           tag: "Instant", accent: "bg-teal-500/15 text-teal-300 border-teal-500/30",          desc: "Interactive sliders with real-time compounding charts, step-up SIP, and inflation check." },
  { href: "/mentor",         icon: "chat",   title: "AI Money Mentor",        subtitle: "24x7 personal finance Q&A",           tag: "Live AI", accent: "bg-slate-500/20 text-slate-200 border-slate-500/30",       desc: "Ask anything about SIPs, taxes, insurance, or retirement powered by Groq gpt-oss-120b." },
];

const STATS = [
  { value: "14Cr+", label: "Demat accounts in India" },
  { value: "95%",   label: "Indians without a plan" },
  { value: "8",     label: "AI-powered modules" },
  { value: "₹0",    label: "Cost to try live" },
];

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Hero */}
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium px-4 py-1.5 rounded-full mb-6">
          <span className="pulse-dot w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block" />
          Powered by Groq AI · 8 Tools · 1-Click Demo Presets
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-5 leading-[1.08]">
          Your money deserves a<br /><span className="gradient-text">smarter advisor.</span>
        </h1>
        <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
          95% of Indians have no financial plan, and advisors charge ₹25,000+/year.
          ET Money Mentor delivers structured financial planning and live AI Q&amp;A in seconds.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/health-score" className="btn-primary text-sm sm:text-base px-7 py-3">Try Live Demo (1-Click Presets) -&gt;</Link>
          <Link href="/mentor" className="btn-secondary text-sm sm:text-base px-7 py-3">Ask AI Mentor</Link>
          <Link href="/sip-calculator" className="btn-secondary text-sm sm:text-base px-7 py-3">SIP Calculator</Link>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs text-slate-400">
          <span>Jump straight into:</span>
          <Link href="/tax-wizard" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 decoration-emerald-500/40">Tax Wizard</Link>
          <span className="text-slate-600">·</span>
          <Link href="/portfolio-xray" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 decoration-emerald-500/40">MF X-Ray</Link>
          <span className="text-slate-600">·</span>
          <Link href="/fire-planner" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 decoration-emerald-500/40">FIRE Planner</Link>
          <span className="text-slate-600">·</span>
          <Link href="/couple-planner" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 decoration-emerald-500/40">Couple Planner</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-16">
        {STATS.map((s) => (
          <div key={s.label} className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 text-center shadow-lg shadow-black/20">
            <div className="text-2xl sm:text-3xl font-extrabold gradient-text tabular-nums">{s.value}</div>
            <div className="text-slate-400 text-xs mt-1.5 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Features — uniform vector icons & bottom-aligned CTAs */}
      <h2 className="text-xl font-bold tracking-tight mb-6 text-slate-100">Everything you need - in one place</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
        {FEATURES.map((f) => (
          <Link key={f.href} href={f.href} className="group card-lift block h-full">
            <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 h-full flex flex-col hover:border-slate-700 shadow-lg shadow-black/20">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${f.accent}`}>
                  <FeatureIcon name={f.icon} />
                </div>
                <span className="text-[11px] font-medium text-slate-300 bg-slate-800/90 border border-slate-700/70 px-2.5 py-0.5 rounded-full">
                  {f.tag}
                </span>
              </div>
              <h3 className="font-semibold text-white text-sm mb-0.5">{f.title}</h3>
              <p className="text-emerald-400 text-xs font-medium mb-2.5">{f.subtitle}</p>
              <p className="text-slate-400 text-xs leading-relaxed mb-5 flex-1">{f.desc}</p>
              <div className="mt-auto pt-3 border-t border-slate-800/80 flex items-center justify-between text-emerald-400 text-xs font-semibold">
                <span>Launch tool</span>
                <span className="transition-transform group-hover:translate-x-1">-&gt;</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* How it works */}
      <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-8 text-center shadow-lg shadow-black/20">
        <h2 className="text-lg font-bold tracking-tight mb-6 text-slate-100">How It Works</h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Pick a preset or enter numbers", desc: "Use 1-click demo personas or input your actual income, goals, and holdings." },
            { step: "02", title: "AI structures the analysis", desc: "FastAPI validates inputs via Pydantic and queries Groq gpt-oss-120b for structured JSON." },
            { step: "03", title: "Explore visual reports", desc: "Review radar charts, regime comparisons, overlap warnings, and milestone timelines." },
          ].map((s) => (
            <div key={s.step} className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-300 text-xs font-bold tabular-nums">
                {s.step}
              </div>
              <h3 className="font-semibold text-white text-sm">{s.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed max-w-xs">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="text-center text-slate-400 text-xs mt-8">
        ET Money Mentor provides general financial education only. Not a SEBI Registered Investment Adviser.
      </p>
    </div>
  );
}
