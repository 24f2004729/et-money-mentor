"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/health-score",     label: "Health Score" },
  { href: "/fire-planner",     label: "FIRE Planner" },
  { href: "/tax-wizard",       label: "Tax Wizard" },
  { href: "/portfolio-xray",   label: "MF X-Ray" },
  { href: "/life-event",       label: "Life Events" },
  { href: "/couple-planner",   label: "Couples" },
  { href: "/sip-calculator",   label: "SIP Calc" },
  { href: "/mentor",           label: "AI Mentor" },
];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-[#0f1629] border-b border-[#1f2937] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-amber-400 flex items-center justify-center text-xs font-black text-white">ET</div>
          <span className="font-bold text-white text-sm hidden sm:block">Money <span className="gradient-text">Mentor</span></span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-0.5">
          {NAV.map(n => (
            <Link key={n.href} href={n.href}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${path === n.href ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
              {n.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link href="/mentor" className="hidden sm:flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors">
            <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-white inline-block" /> Ask Mentor
          </Link>
          {/* Mobile hamburger */}
          <button onClick={() => setOpen(!open)} className="lg:hidden text-gray-400 hover:text-white p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="lg:hidden bg-[#0f1629] border-t border-[#1f2937] px-4 py-3">
          <div className="grid grid-cols-2 gap-1">
            {NAV.map(n => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${path === n.href ? "bg-emerald-500/10 text-emerald-400" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
                {n.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
