"use client";
import { Cigarette } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useStore, useHydrated } from "@/store/useStore";
import { dayKey } from "@/lib/stats";
import type { LogEntry } from "@/types";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function History() {
  const hydrated = useHydrated();
  const { logs, settings } = useStore();
  if (!hydrated) return null;

  const groups = Object.entries(
    logs.reduce<Record<string, LogEntry[]>>(
      (a, l) => ((a[dayKey(l.ts)] ??= []).push(l), a),
      {},
    ),
  ).sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <div className="h-auto w-full flex justify-center items-center pt-5 pb-10">
      <div
        className="h-auto w-[90%] md:w-[60%] flex flex-col justify-center
        items-center gap-10"
      >
        {groups.length === 0 && (
          <div
            className="h-auto w-full flex flex-col justify-center items-center
          gap-4"
          >
            <p className="text-sm font-medium text-muted-foreground">
              Nothing logged yet!
            </p>
            <Link href="/">
              <Button variant="default" size="sm">
                Log +1 Cigarette
              </Button>
            </Link>
          </div>
        )}
        {groups.map(([day, items]) => (
          <Card key={day} className="h-auto w-full">
            <CardContent>
              <div className="flex justify-between text-sm font-medium">
                <span>
                  {new Date(day + "T00:00").toLocaleDateString(undefined, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </span>
                <span className="text-muted-foreground">
                  {items.length} / {settings.dailyLimit}
                </span>
              </div>
              <Separator className="my-2" />
              <div className="space-y-3">
                {[...items].reverse().map((l) => (
                  <div
                    key={l.id}
                    className="w-full flex items-center justify-between text-sm"
                  >
                    <span>
                      <Cigarette size={72} className="text-destructive" />
                    </span>
                    <span className="flex justify-center items-center gap-5">
                      <span className="text-sm font-medium tabular-nums text-muted-foreground">
                        {new Date(l.ts).toLocaleTimeString(undefined, {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                      <span>
                        {l.crossed && (
                          <Badge variant="destructive">
                            {l.reason}
                          </Badge>
                        )}

                      </span>
                      <span>
                        <h2 className="font-semibold">
                          {settings.currency}{"  "}{Math.round(l.cost)}
                        </h2>
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
