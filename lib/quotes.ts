import type { LogEntry, Settings } from "@/types";
import { DAY, dayKey, dayTotals, underLimitStreak } from "./stats";

type Quote = { text: string; by: string };
const q = (text: string, by: string): Quote => ({ text, by });

// Real quotes, each under 15 words. Add more per bucket to widen the rotation.
const LAO = q("A journey of a thousand miles begins with a single step.", "Lao Tzu");
const FAITH = q("Faith is the bird that feels the light when the dawn is still dark.", "Rabindranath Tagore");
const BUTTERFLY = q("The butterfly counts not months but moments, and has time enough.", "Rabindranath Tagore");
const STROKES = q("Little strokes fell great oaks.", "Benjamin Franklin");
const DONE = q("Well done is better than well said.", "Benjamin Franklin");
const ENTHUSIASM = q("Nothing great was ever achieved without enthusiasm.", "Ralph Waldo Emerson");
const FREE = q("No man is free who is not master of himself.", "Epictetus");
const IMAGINATION = q("We suffer more often in imagination than in reality.", "Seneca");
const WHY = q("He who has a why to live can bear almost any how.", "Friedrich Nietzsche");
const DO_BETTER = q("When you know better, do better.", "Maya Angelou");
const ATTEMPT = q("Nothing will ever be attempted if all possible objections must first be overcome.", "Samuel Johnson");

const BANK = {
  crossed: {
    lines: ["You went over today. Note why, reset, and make tomorrow count.", "One day doesn't erase your progress. Log it honestly and move on."],
    quotes: [DO_BETTER, FAITH, ATTEMPT],
  },
  atLimit: {
    lines: ["You've hit today's limit. Holding here is a win.", "That's your cap. Anything more is a choice you'd have to own."],
    quotes: [FREE, WHY],
  },
  nearLimit: {
    lines: ["{left} left today. Wait 10 minutes. Cravings peak and pass.", "Almost at your limit. Drink some water and ride it out."],
    quotes: [IMAGINATION, WHY],
  },
  milestone: {
    lines: ["{streak} days under your limit. This is becoming who you are.", "{streak}-day streak. Protect it."],
    quotes: [FREE, DONE, STROKES],
  },
  improving: {
    lines: ["Your 7-day average is down {drop}% from last week. It's working.", "{drop}% fewer than last week. Keep the direction."],
    quotes: [STROKES, ENTHUSIASM, BUTTERFLY],
  },
  steady: {
    lines: ["{streak} days in a row. You're no longer starting, you're doing it.", "{streak}-day streak. Steady wins."],
    quotes: [FREE, DONE, BUTTERFLY],
  },
  building: {
    lines: ["{streak}-day streak. Momentum is building.", "{streak} days strong. Don't break the chain."],
    quotes: [ENTHUSIASM, BUTTERFLY, STROKES],
  },
  early: {
    lines: ["Streak started. One clean day at a time.", "You're under your limit. Make it two in a row."],
    quotes: [STROKES, LAO, FAITH],
  },
  onTrack: {
    lines: ["{left} left today, and you don't have to use them all.", "In control so far. Keep it steady."],
    quotes: [BUTTERFLY, DONE],
  },
  fresh: {
    lines: ["A new day. Every cigarette you skip counts.", "Clean slate. Stay under {limit} today."],
    quotes: [LAO, FAITH, ATTEMPT],
  },
} as const;

export function pickMessage(logs: LogEntry[], s: Settings, now = Date.now()) {
  const t = dayTotals(logs, dayKey(now));
  const streak = underLimitStreak(logs, s, now);
  const pct = t.count / s.dailyLimit;

  // Trend: this 7-day average vs the previous 7 days (needs 2 weeks of data)
  const first = logs.length ? Math.min(...logs.map((l) => l.ts)) : now;
  const avg = (end: number) => logs.filter((l) => l.ts > end - 7 * DAY && l.ts <= end).length / 7;
  const prev = avg(now - 7 * DAY);
  const drop = now - first >= 14 * DAY && prev > 0 ? Math.round(((prev - avg(now)) / prev) * 100) : 0;

  let b: keyof typeof BANK;
  if (t.crossed > 0) b = "crossed";
  else if (pct >= 1) b = "atLimit";
  else if (pct >= 0.8) b = "nearLimit";
  else if ([3, 7, 14, 30, 60, 100].includes(streak)) b = "milestone";
  else if (drop >= 10) b = "improving";
  else if (streak >= 7) b = "steady";
  else if (streak >= 3) b = "building";
  else if (streak >= 1) b = "early";
  else b = t.count === 0 ? "fresh" : "onTrack";

  const seed = Math.floor(now / DAY) + t.count; // stable through the day, changes per log
  const { lines, quotes } = BANK[b];
  const line = lines[seed % lines.length]
    .replace("{left}", String(Math.max(0, s.dailyLimit - t.count)))
    .replace("{streak}", String(streak))
    .replace("{limit}", String(s.dailyLimit))
    .replace("{drop}", String(drop));
  return { line, quote: quotes[(seed + 1) % quotes.length] };
}