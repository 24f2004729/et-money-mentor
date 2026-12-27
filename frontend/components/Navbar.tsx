"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/health-score",   label: "Health Score" },
  { href: "/fire-planner",   label: "FIRE Planner" },
  { href: "/tax-wizard",     label: "Tax Wizard" },
  { href: "/portfolio-xray", label: "MF X-Ray" },
  { href: "/life-event",     label: "Life Events" },
  { href: "/couple-planner", label: "Couples" },
  { href: "/sip-calculator", label: "SIP Calc" },
];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-amber-400 flex items-center justify-center text-[11px] font-black text-slate-950 shadow-md shadow-emerald-500/20">
            ET
          </div>
          <span className="font-bold text-white text-sm tracking-tight hidden sm:block">
            Money <span className="gradient-text">Mentor</span>
          </span>
        </Link>

        {/* Desktop nav — relaxed spacing, no duplicate Mentor link */}
        <div className="hidden lg:flex items-center gap-1.5">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                path === n.href
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/mentor"
            className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all ${
              path === "/mentor"
                ? "bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25"
                : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20"
            }`}
          >
            <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-slate-950 inline-block" />
            AI Mentor
          </Link>
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-slate-950 border-t border-slate-800/80 px-4 py-3">
          <div className="grid grid-cols-2 gap-1.5">
            {[...NAV, { href: "/mentor", label: "AI Mentor" }].map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  path === n.href
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {n.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
