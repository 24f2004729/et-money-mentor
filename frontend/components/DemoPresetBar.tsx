"use client";

import React from "react";

export interface DemoPreset {
  id: string;
  label: string;
  subtitle?: string;
}

interface DemoPresetBarProps {
  presets: DemoPreset[];
  activeId?: string;
  onSelect: (id: string) => void;
  onReset: () => void;
  onRunNow?: () => void;
  loading?: boolean;
  note?: string;
}

export function DemoPresetBar({
  presets,
  activeId,
  onSelect,
  onReset,
  onRunNow,
  loading = false,
  note = "Loads realistic Indian sample data across every step.",
}: DemoPresetBarProps) {
  return (
    <div className="bg-[#111827] border border-emerald-500/30 rounded-2xl p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
            Demo Presets
          </span>
          <span className="text-xs text-gray-400">{note}</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-gray-400 hover:text-white underline underline-offset-2 transition-colors"
        >
          Reset
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p.id)}
            className={`text-left px-3 py-2 rounded-xl border text-xs transition-all ${
              activeId === p.id
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
                : "border-[#374151] bg-[#1f2937] text-gray-300 hover:border-emerald-500/50 hover:text-white"
            }`}
          >
            <div className="font-semibold">{p.label}</div>
            {p.subtitle && <div className="text-[10px] text-gray-400 mt-0.5">{p.subtitle}</div>}
          </button>
        ))}
        {onRunNow && (
          <button
            type="button"
            onClick={onRunNow}
            disabled={loading}
            className="ml-auto px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
          >
            {loading ? "Running AI..." : "Run Analysis Now ->"}
          </button>
        )}
      </div>
    </div>
  );
}
