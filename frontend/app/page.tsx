import Link from "next/link";

const FEATURES = [
  { href: "/health-score",   icon: "💊", title: "Money Health Score",        subtitle: "6-dimension wellness check",             tag: "5 mins",   accent: "from-emerald-500 to-teal-500",   desc: "Score across emergency fund, insurance, investments, debt, tax, and retirement — with radar chart." },
  { href: "/fire-planner",   icon: "🔥", title: "FIRE Path Planner",          subtitle: "Month-by-month FIRE roadmap",           tag: "10 mins",  accent: "from-amber-500 to-orange-500",   desc: "Get exact SIP amounts, asset allocation, and year-by-year milestones to retire on your terms." },
  { href: "/tax-wizard",     icon: "🧾", title: "Tax Wizard",                 subtitle: "Find every rupee on the table",         tag: "7 mins",   accent: "from-violet-500 to-purple-500",  desc: "Old vs New regime with your exact numbers. Missed deductions. Ranked tax-saving instruments." },
  { href: "/portfolio-xray", icon: "🔬", title: "MF Portfolio X-Ray",         subtitle: "Upload CAMS → instant analysis",        tag: "2 mins",   accent: "from-blue-500 to-cyan-500",      desc: "XIRR, overlap detection, expense drag, benchmark comparison, and AI rebalancing plan." },
  { href: "/life-event",     icon: "🎯", title: "Life Event Advisor",         subtitle: "Bonus, marriage, baby, inheritance",    tag: "8 mins",   accent: "from-pink-500 to-rose-500",      desc: "Tailored financial action plan for life's big moments — with 12-month milestone timeline." },
  { href: "/couple-planner", icon: "💍", title: "Couple's Money Planner",     subtitle: "India's first AI joint finance tool",   tag: "10 mins",  accent: "from-indigo-500 to-violet-500",  desc: "HRA optimisation, NPS split, SIP allocation, combined net worth tracker — for both of you." },
  { href: "/sip-calculator", icon: "📈", title: "SIP Calculator",             subtitle: "Live corpus growth visualisation",      tag: "Instant",  accent: "from-teal-500 to-emerald-500",   desc: "Interactive sliders with real-time corpus chart, step-up SIP, and inflation reality check." },
  { href: "/mentor",         icon: "🤖", title: "AI Money Mentor",            subtitle: "24×7 personal finance advisor",         tag: "Instant",  accent: "from-slate-500 to-gray-500",     desc: "Ask anything about SIPs, taxes, insurance, retirement. India-specific, actual numbers." },
];

const STATS = [
  { value: "14Cr+", label: "Demat accounts in India" },
  { value: "95%",   label: "Indians without a plan" },
  { value: "8",     label: "AI-powered tools" },
  { value: "₹0",    label: "Cost forever" },
];

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium px-4 py-1.5 rounded-full mb-6">
          <span className="pulse-dot w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block" />
          Powered by Groq AI · 8 Features · Built for India
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold mb-4 leading-tight">
          Your money deserves a<br /><span className="gradient-text">smarter advisor.</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
          95% of Indians have no financial plan. Financial advisors charge ₹25,000+/year.
          ET Money Mentor gives every Indian a world-class financial advisor — for free.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/health-score" className="btn-primary text-base px-8 py-3">Try Live Demo (1-Click Presets) →</Link>
          <Link href="/mentor" className="btn-secondary text-base px-8 py-3">Ask AI Mentor (Groq)</Link>
          <Link href="/sip-calculator" className="btn-secondary text-base px-8 py-3">SIP Calculator</Link>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-gray-400">
          <span>Quick demo links:</span>
          <Link href="/tax-wizard" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2">Tax Wizard</Link>
          <span>·</span>
          <Link href="/portfolio-xray" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2">MF X-Ray</Link>
          <span>·</span>
          <Link href="/fire-planner" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2">FIRE Planner</Link>
          <span>·</span>
          <Link href="/couple-planner" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2">Couple Planner</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-16">
        {STATS.map(s => (
          <div key={s.label} className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 text-center">
            <div className="text-2xl font-extrabold gradient-text">{s.value}</div>
            <div className="text-gray-400 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <h2 className="text-2xl font-bold mb-6">Everything you need — in one place</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
        {FEATURES.map(f => (
          <Link key={f.href} href={f.href} className="group card-lift">
            <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-5 h-full hover:border-[#374151]">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.accent} flex items-center justify-center text-xl`}>{f.icon}</div>
                <span className="text-xs text-gray-500 bg-[#1f2937] px-2 py-0.5 rounded-lg">{f.tag}</span>
              </div>
              <h3 className="font-bold text-white text-sm mb-0.5">{f.title}</h3>
              <p className="text-emerald-400 text-xs font-medium mb-2">{f.subtitle}</p>
              <p className="text-gray-400 text-xs leading-relaxed mb-4">{f.desc}</p>
              <div className="flex items-center text-emerald-400 text-xs font-semibold gap-1 group-hover:gap-2 transition-all">
                Get started <span className="transition-transform group-hover:translate-x-1">→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* How it works */}
      <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-8 text-center">
        <h2 className="text-xl font-bold mb-6">How It Works</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { step:"01", title:"Answer a few questions", desc:"Tell us about your income, goals, and current financial situation." },
            { step:"02", title:"AI analyses your profile", desc:"Groq AI cross-references your data against Indian financial benchmarks and regulations." },
            { step:"03", title:"Get your personalised plan", desc:"Receive specific, actionable recommendations — with rupee figures, not vague advice." },
          ].map(s => (
            <div key={s.step} className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xs font-bold">{s.step}</div>
              <h3 className="font-semibold text-white">{s.title}</h3>
              <p className="text-gray-400 text-sm">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="text-center text-gray-600 text-xs mt-8">ET Money Mentor provides general financial information. Not a SEBI Registered Investment Adviser.</p>
    </div>
  );
}
