"use client";
import type { LogEntry, Settings } from "@/types";
import { useEffect, useState } from "react";
import { stickCost, wouldCross } from "@/lib/stats";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const DEFAULTS: Settings = {
  dailyLimit: 10,
  dailyBudget: 150,
  packPrice: 150,
  sticksPerPack: 10,
  baselinePerDay: 15,
  currency: "BDT",
};

type State = {
  settings: Settings;
  logs: LogEntry[];
  addLog: (reason?: string) => void; // call after override confirm if wouldCross() is true
  undoLast: () => void;
  removeLog: (id: string) => void;
  reset: () => void;
  updateSettings: (p: Partial<Settings>) => void;
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      settings: DEFAULTS,
      logs: [],
      addLog: (reason) => {
        const { logs, settings } = get();
        const entry: LogEntry = {
          id: crypto.randomUUID(),
          ts: Date.now(),
          cost: stickCost(settings),
          crossed: wouldCross(logs, settings),
          reason,
        };
        set({ logs: [...logs, entry] });
      },
      undoLast: () => set((st) => ({ logs: st.logs.slice(0, -1) })),
      removeLog: (id) => set((st) => ({ logs: st.logs.filter((l) => l.id !== id) })),
      reset: () => set({ logs: [], settings: DEFAULTS }),
      updateSettings: (p) => set((st) => ({ settings: { ...st.settings, ...p } })),
    }),
    { name: "habit-tracker-v1" } // localStorage; works offline
  )
);

export const useHydrated = () => {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
};
