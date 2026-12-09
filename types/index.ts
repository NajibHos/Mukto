export type LogEntry = {
  id: string;
  ts: number;       // epoch ms
  cost: number;     // price of one stick at log time
  crossed: boolean; // true if this log went past a limit (consented)
  reason?: string;  // stress | boredom | social | craving | other
};

export type Settings = {
  dailyLimit: number;     // max sticks per day
  dailyBudget: number;    // max spend per day
  packPrice: number;
  sticksPerPack: number;
  baselinePerDay: number; // your usual daily count before using the app
  currency: string;
};
