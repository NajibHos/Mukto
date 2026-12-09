"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useStore, useHydrated } from "@/store/useStore";

const FIELDS = [
  ["dailyLimit", "Daily limit (cigarettes)"],
  ["dailyBudget", "Daily budget"],
  ["packPrice", "Pack price"],
  ["sticksPerPack", "Cigarettes per pack"],
  ["baselinePerDay", "Usual per day before Mukto"],
] as const;

export default function SettingsPage() {
  const hydrated = useHydrated();
  const { settings: s, updateSettings, reset } = useStore();
  const [d, setD] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    if (hydrated)
      setD(
        Object.fromEntries(Object.entries(s).map(([k, v]) => [k, String(v)])),
      );
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return null;

  const save = () => {
    const nums = Object.fromEntries(FIELDS.map(([k]) => [k, Number(d[k])]));
    if (Object.values(nums).some((n) => !(n > 0)))
      return toast.error("Enter numbers above zero.");
    updateSettings({ ...nums, currency: d.currency });
    toast("Saved");
  };

  return (
    <div className="h-auto w-full flex justify-center items-center pt-5 pb-10">
      <div className="h-auto w-[90%] md:w-[60%] flex flex-col justify-center items-center gap-10">
        <Card className="h-auto w-full">
          <CardContent>
            <form
              className="h-auto w-full flex flex-col justify-center items-start
            gap-5"
            >
              <div className="w-full space-y-2.5">
                <Label>Daily limit (cigarettes)</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  value={d.dailyLimit}
                  onChange={(e) => setD({ ...d, dailyLimit: e.target.value })}
                />
              </div>
              <div className="w-full space-y-2.5">
                <Label>Daily budget</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  value={d.dailyBudget}
                  onChange={(e) => setD({ ...d, dailyBudget: e.target.value })}
                />
              </div>
              <div className="w-full space-y-2.5">
                <Label>Pack price</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  value={d.packPrice}
                  onChange={(e) => setD({ ...d, packPrice: e.target.value })}
                />
              </div>
              <div className="w-full space-y-2.5">
                <Label>Sticks per pack</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  value={d.sticksPerPack}
                  onChange={(e) =>
                    setD({ ...d, sticksPerPack: e.target.value })
                  }
                />
              </div>
              <div className="w-full space-y-2.5">
                <Label>Baseline per day before Mukto</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  value={d.baselinePerDay}
                  onChange={(e) =>
                    setD({ ...d, baselinePerDay: e.target.value })
                  }
                />
              </div>
              <Button size="lg" className="w-full" onClick={save}>
                Save
              </Button>
              <AlertDialog>
                {/* @ts-ignore */}
                <AlertDialogTrigger asChild className="w-full -mt-2">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full text-destructive"
                  >
                    Reset all data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-w-sm">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset everything?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This deletes all logs and restores default settings.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="w-full flex justify-start! gap-4">
                    <AlertDialogAction
                      onClick={() => {
                        reset();
                        setD(null);
                        toast("Data cleared");
                      }}
                    >
                      Reset
                    </AlertDialogAction>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
