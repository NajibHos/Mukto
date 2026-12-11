"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useStore, useHydrated } from "@/store/useStore";
import { DAY, dayKey, dayTotals, wouldCross } from "@/lib/stats";
import { pickMessage } from "@/lib/quotes";
import { NumberTicker } from "@/components/ui/number-ticker";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { weeklyStatus } from "@/lib/stats";
import { crossingsLast7 } from "@/lib/stats";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PHRASE = "I choose to cross my limit";
const REASONS = ["stress", "boredom", "social", "craving"];

// define chart config with type safety
const config = {
  count: { label: "Cigarettes", color: "var(--chart-1)" },
} satisfies ChartConfig;

export default function Home() {
  const hydrated = useHydrated();
  const { logs, settings, addLog, undoLast } = useStore();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [phrase, setPhrase] = useState("");
  const [stickRange, setStickRange] = useState("7");
  const [costRange, setCostRange] = useState("7");

  // Prevent hydration mismatch
  if (!hydrated) return null;

  const totalCount = dayTotals(logs, dayKey(Date.now()));
  const crossing = wouldCross(logs, settings, Date.now());
  const reset = () => {
    setOpen(false);
    setReason("");
    setPhrase("");
  };

  const log = () => {
    if (crossing) return setOpen(true);

    // Log the entry and show a toast with an undo option
    addLog();

    // Show a toast notification with an undo action
    toast("Logged", { action: { label: "Undo", onClick: undoLast } });
  };

  const confirm = () => {
    addLog(reason || undefined);

    // Show a toast notification with an undo action
    reset();

    // Show a toast notification indicating that the limit was crossed
    toast.error("Limit crossed and logged honestly.");
  };

  const now = Date.now();
  const num = Number(stickRange);

  // cost data throughout the selected range
  const costData = Array.from({ length: Number(costRange) }, (_, i) => {
    const ts = now - (Number(costRange) - 1 - i) * DAY;
    return {
      day: new Date(ts).toLocaleDateString(
        undefined,
        costRange === "7" ? { weekday: "short" } : { day: "numeric" },
      ),
      cost: Math.round(dayTotals(logs, dayKey(ts)).cost),
    };
  });

  // const costTotal = costData.reduce((sum, d) => sum + d.cost, 0);

  const costConfig = {
    cost: { label: `Spent (${settings.currency})`, color: "var(--chart-1)" },
  } satisfies ChartConfig;

  const chartData = Array.from({ length: num }, (_, i) => {
    const ts = now - (num - 1 - i) * DAY;
    return {
      day: new Date(ts).toLocaleDateString(
        undefined,
        num === 7 ? { weekday: "short" } : { day: "numeric" },
      ),
      count: dayTotals(logs, dayKey(ts)).count,
    };
  });

  return (
    <div className="h-auto w-full pt-5 pb-10 flex justify-center items-center">
      <div
        className="h-auto w-[90%] flex flex-col justify-center items-center
        gap-10"
      >
        <div className="h-auto w-full flex justify-end items-center gap-4">
          <Button
            variant={
              totalCount.count >= settings.dailyLimit
                ? "destructive"
                : "default"
            }
            size="lg"
            onClick={log}
          >
            +1 Cigarette
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={undoLast}
            disabled={totalCount.count === 0}
          >
            Undo recent log
          </Button>
        </div>
        <div className="h-auto w-full grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="h-auto w-full">
            <Card>
              <CardHeader>
                <CardTitle>Today's Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="h-auto w-full flex justify-start items-center md:items-end
                  gap-2"
                >
                  <NumberTicker
                    value={totalCount.count}
                    className={`text-2xl md:text-4xl font-medium tabular-nums tracking-tighter whitespace-pre-wrap
                      ${totalCount.count >= settings.dailyLimit ? "text-destructive" : ""}`}
                  />
                  <span>
                    <h2 className="text-base md:text-2xl font-medium tracking-tight text-muted-foreground">
                      / <span className="font-bold">{settings.dailyLimit}</span>{" "}
                      today
                    </h2>
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="h-auto w-full">
            <Card>
              <CardHeader>
                <CardTitle>Today's Cost</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="h-auto w-full flex justify-start items-center md:items-end
                  gap-2"
                >
                  <NumberTicker
                    value={totalCount.cost}
                    className={`text-2xl md:text-4xl font-medium tabular-nums tracking-tighter whitespace-pre-wrap
                      ${totalCount.cost > settings.dailyBudget ? "text-destructive" : ""}`}
                  />
                  <span>
                    <h2 className="text-base md:text-2xl font-medium tracking-tight text-muted-foreground">
                      / BDT{" "}
                      <span className="font-bold">{settings.dailyBudget}</span>
                    </h2>
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="h-auto w-full">
            <Card>
              <CardHeader>
                <CardTitle>Limit Crossed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-auto w-full flex justify-start items-center md:items-end gap-2">
                  <NumberTicker
                    value={crossingsLast7(logs)}
                    className="text-2xl md:text-4xl font-medium tabular-nums tracking-tighter whitespace-pre-wrap"
                  />
                  <span>
                    <h2 className="text-base md:text-2xl font-medium tracking-tight text-muted-foreground">
                      days
                    </h2>
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="h-auto w-full">
            <Card>
              <CardHeader>
                <CardTitle>Overall Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-auto w-full flex justify-start items-center">
                  <h2
                    className={`text-2xl md:text-4xl font-semibold
                    ${weeklyStatus(logs, settings, now)?.label === "Excellent" ? "text-green-600" : weeklyStatus(logs, settings, now)?.label === "Good" ? "text-teal-600" : weeklyStatus(logs, settings, now)?.label === "Fair" ? "text-orange-600" : weeklyStatus(logs, settings, now)?.label === "Very Bad" ? "text-red-600" : ""}`}
                  >
                    {weeklyStatus(logs, settings, now)?.label || "N/A"}
                  </h2>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        <div className="h-auto w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* <div className="h-auto w-full">
            <Card>
              <CardHeader>
                <CardTitle>Message</CardTitle>
              </CardHeader>
              <CardContent>
                <h2
                  className="text-base font-medium italic text-mist-700
                  dark:text-mist-300"
                >
                  {'"'}
                  {pickMessage(logs, settings).line}
                  {'"'}
                </h2>
              </CardContent>
            </Card>
          </div> */}
          <div className="h-auto w-full flex justify-center items-center">
            <Card className="h-auto w-full">
              <CardHeader>
                <CardTitle>Cost per day</CardTitle>
                <Tabs value={costData} onValueChange={setCostRange}>
                  <TabsList>
                    <TabsTrigger value="7">7d</TabsTrigger>
                    <TabsTrigger value="30">30d</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent>
                <ChartContainer config={costConfig} className="h-48 w-full">
                  <BarChart data={costData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      hide
                      domain={[
                        0,
                        Math.max(
                          settings.dailyBudget,
                          ...costData.map((d) => d.cost),
                        ) + 10,
                      ]}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ReferenceLine
                      y={settings.dailyBudget}
                      strokeDasharray="4 4"
                      stroke="var(--destructive)"
                    />
                    <Bar dataKey="cost" fill="var(--color-cost)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
          <div className="h-auto w-full flex justify-center items-center">
            <Card className="h-auto w-full">
              <CardHeader>
                <CardTitle>Cigarettes per day</CardTitle>
                <Tabs value={stickRange} onValueChange={setStickRange}>
                  <TabsList>
                    <TabsTrigger value="7">7d</TabsTrigger>
                    <TabsTrigger value="30">30d</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent>
                <ChartContainer config={config} className="h-48 w-full">
                  <BarChart data={chartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      hide
                      domain={[
                        0,
                        Math.max(
                          settings.dailyLimit,
                          ...chartData.map((d) => d.count),
                        ) + 1,
                      ]}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ReferenceLine
                      y={settings.dailyLimit}
                      strokeDasharray="4 4"
                      stroke="var(--destructive)"
                    />
                    <Bar dataKey="count" fill="var(--color-count)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </div>

        <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : reset())}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>You're about to cross your limit</DialogTitle>
              <DialogDescription>
                Today's stats are {totalCount.count}/{settings.dailyLimit}{" "}
                cigarettes and cost is BDT {Math.round(totalCount.cost)}.
                Proceed with your own concent!
              </DialogDescription>
            </DialogHeader>
            <ToggleGroup
              type="single"
              // @ts-ignore
              value={reason}
              // @ts-ignore
              onValueChange={setReason}
              className="flex-wrap justify-start -mt-1"
            >
              {REASONS.map((r) => (
                <ToggleGroupItem
                  key={r}
                  value={r}
                  variant={reason === r ? "default" : "outline"}
                  className="capitalize"
                >
                  {r}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <p className="text-sm font-medium text-muted-foreground -mt-2.5">
              Type <span className="font-bold text-destructive">{PHRASE}</span>{" "}
              to confirm.
            </p>
            <Input
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder={"Type here..."}
              className="-mt-2.5"
            />
            <DialogFooter
              className="w-full flex flex-col md:flex-row
              justify-start! items-center gap-4 -mt-1"
            >
              <Button
                variant="destructive"
                size="lg"
                className="w-full md:w-auto"
                disabled={phrase.trim().toLowerCase() !== PHRASE.toLowerCase()}
                onClick={confirm}
              >
                Confirm
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={reset}
                className="w-full md:w-auto"
              >
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
