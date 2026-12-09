"use client";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore, useHydrated } from "@/store/useStore";
import { DAY, dayKey, dayTotals, underLimitStreak, crossingsLast7, moneySaved, reasonBreakdown } from "@/lib/stats";


const config = { count: { label: "Cigarettes", color: "var(--chart-1)" } } satisfies ChartConfig;

export default function Stats() {
  const hydrated = useHydrated();
  const { logs, settings: s } = useStore();
  const [range, setRange] = useState("7");
  if (!hydrated) return null;

  const now = Date.now();
  const n = Number(range);
  const data = Array.from({ length: n }, (_, i) => {
    const ts = now - (n - 1 - i) * DAY;
    return {
      day: new Date(ts).toLocaleDateString(undefined, n === 7 ? { weekday: "short" } : { day: "numeric" }),
      count: dayTotals(logs, dayKey(ts)).count,
    };
  });
  const stats = [
    ["Streak", `${underLimitStreak(logs, s)} days`],
    ["Crossed (7d)", String(crossingsLast7(logs))],
    ["Saved", `${s.currency}${Math.round(moneySaved(logs, s))}`],
    ["Spent today", `${s.currency}${Math.round(dayTotals(logs, dayKey(now)).cost)}`],
  ];
  const reasons = Object.entries(reasonBreakdown(logs));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight">Stats</h1>
      <div className="grid grid-cols-2 gap-3">
        {stats.map(([l, v]) => (
          <Card key={l} className="border-none bg-muted/50 shadow-none">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{l}</p>
              <p className="text-2xl font-light">{v}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-none bg-muted/50 shadow-none">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium">Cigarettes per day</CardTitle>
          <Tabs value={range} onValueChange={setRange}>
            <TabsList><TabsTrigger value="7">7d</TabsTrigger><TabsTrigger value="30">30d</TabsTrigger></TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <ChartContainer config={config} className="h-48 w-full">
            <BarChart data={data}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis hide domain={[0, Math.max(s.dailyLimit, ...data.map((d) => d.count)) + 1]} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ReferenceLine y={s.dailyLimit} strokeDasharray="4 4" stroke="var(--destructive)" />
              <Bar dataKey="count" fill="var(--color-count)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card className="border-none bg-muted/50 shadow-none">
        <CardHeader><CardTitle className="text-sm font-medium">Why you crossed</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {reasons.length === 0 && <p className="text-sm text-muted-foreground">No crossings. Keep it up.</p>}
          {reasons.map(([r, c]) => <Badge key={r} variant="secondary" className="capitalize">{r} · {c}</Badge>)}
        </CardContent>
      </Card>
    </div>
  );
}
