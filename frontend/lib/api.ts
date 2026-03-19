const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${path} failed: ${err}`);
  }
  const json = await res.json();
  if (!json.success) throw new Error(json.detail ?? "Unknown error");
  return json.data as T;
}

export const api = {
  healthScore:   (body: unknown) => post("/api/health-score", body),
  firePlanner:   (body: unknown) => post("/api/fire-planner", body),
  portfolioXray: (body: unknown) => post("/api/portfolio-xray", body),
  taxWizard:     (body: unknown) => post("/api/tax-wizard", body),
  chat:          (body: unknown) => post<{ response: string }>("/api/mentor/chat", body),
  lifeEvent:     (body: unknown) => post("/api/life-event", body),
  couplePlanner: (body: unknown) => post("/api/couple-planner", body),
  sipCalculator: (body: unknown) => post("/api/sip-calculator", body),
};

export function fmt(n: number) {
  if (!n && n !== 0) return "₹0";
  const abs = Math.abs(n);
  if (abs >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(1)}Cr`;
  if (abs >= 1_00_000)   return `₹${(n / 1_00_000).toFixed(1)}L`;
  if (abs >= 1_000)      return `₹${(n / 1_000).toFixed(0)}K`;
  return `₹${n.toFixed(0)}`;
}

export function fmtFull(n: number) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}
