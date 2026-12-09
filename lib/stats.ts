import type { LogEntry, Settings } from "@/types";
export const DAY = 864e5;
// YYYY-MM-DD, local time
export const dayKey = (ts: number) => new Date(ts).toLocaleDateString("en-CA");
export const stickCost = (s: Settings) => s.packPrice / s.sticksPerPack;

export function dayTotals(logs: LogEntry[], key: string) {
  const d = logs.filter((l) => dayKey(l.ts) === key);
  return {
    count: d.length,
    cost: d.reduce((sum, l) => sum + l.cost, 0),
    crossed: d.filter((l) => l.crossed).length,
  };
}

// True if the NEXT log would break the count limit or the budget -> show override modal
export function wouldCross(logs: LogEntry[], s: Settings, now = Date.now()) {
  const t = dayTotals(logs, dayKey(now));
  return t.count + 1 > s.dailyLimit || t.cost + stickCost(s) > s.dailyBudget;
}

// Consecutive days (including today if still clean) with no limit crossed
export function underLimitStreak(logs: LogEntry[], s: Settings, now = Date.now()) {
  if (!logs.length) return 0;
  const first = Math.min(...logs.map((l) => l.ts));
  let streak = 0;
  for (let i = 0; now - i * DAY >= first - DAY; i++) {
    const t = dayTotals(logs, dayKey(now - i * DAY));
    const clean = t.crossed === 0 && t.count <= s.dailyLimit && t.cost <= s.dailyBudget;
    if (!clean) break;
    streak++;
  }
  return streak;
}

export const crossingsLast7 = (logs: LogEntry[], now = Date.now()) =>
  logs.filter((l) => l.crossed && l.ts > now - 7 * DAY).length;

export function moneySaved(logs: LogEntry[], s: Settings, now = Date.now()) {
  if (!logs.length) return 0;
  const days = Math.max(1, Math.ceil((now - Math.min(...logs.map((l) => l.ts))) / DAY));
  return Math.max(0, (s.baselinePerDay * days - logs.length) * stickCost(s));
}

export function reasonBreakdown(logs: LogEntry[]) {
  const out: Record<string, number> = {};
  logs.filter((l) => l.crossed).forEach((l) => {
    const r = l.reason ?? "unspecified";
    out[r] = (out[r] ?? 0) + 1;
  });
  return out;
}

// weekly status
export type WeeklyStatus = {
  score: number;      // 0-100
  label: "Excellent" | "Good" | "Fair" | "Needs work";
  clean: number;      // days with no limit crossed
  span: number;       // days counted (1-7)
  avg: number;        // cigarettes per day over the window
  crossings: number;  // logs that crossed a limit
};

export function weeklyStatus(logs: LogEntry[], s: Settings, now = Date.now()): WeeklyStatus | null {
  if (!logs.length) return null;

  // Only count days since your first log, up to 7, so new users aren't judged on empty days
  const first = Math.min(...logs.map((l) => l.ts));
  const sinceFirst =
    Math.round((new Date(dayKey(now)).getTime() - new Date(dayKey(first)).getTime()) / DAY) + 1;
  const span = Math.min(7, sinceFirst);

  let clean = 0, count = 0, crossings = 0;
  for (let i = 0; i < span; i++) {
    const t = dayTotals(logs, dayKey(now - i * DAY));
    count += t.count;
    crossings += t.crossed;
    if (t.crossed === 0 && t.count <= s.dailyLimit && t.cost <= s.dailyBudget) clean++;
  }

  const avg = count / span;
  const consistency = (clean / span) * 50;                                           // 50 pts: days within limits
  const reduction = Math.max(0, Math.min(1, (s.baselinePerDay - avg) / s.baselinePerDay)) * 30; // 30 pts: below your usual
  const control = Math.max(0, 20 - crossings * 5);                                   // 20 pts: -5 per crossing

  const score = Math.round(consistency + reduction + control);
  const label = score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Fair" : "Needs work";
  return { score, label, clean, span, avg: Math.round(avg * 10) / 10, crossings };
}
