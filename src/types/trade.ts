export type TradeDirection = "long" | "short";

export type TradeStatus = "open" | "closed";

export type TradeOutcome = "win" | "loss" | "breakeven";

export const TRADE_EMOTIONS = [
  "calm",
  "confident",
  "focused",
  "anxious",
  "fearful",
  "greedy",
  "fomo",
  "revenge",
  "frustrated",
  "distracted",
] as const;

export type TradeEmotion = (typeof TRADE_EMOTIONS)[number];

export type ExecutionQuality = 1 | 2 | 3 | 4 | 5;

export const EXECUTION_QUALITY_LABELS: Record<ExecutionQuality, string> = {
  1: "Poor",
  2: "Below average",
  3: "Average",
  4: "Good",
  5: "Excellent",
};

export type AssetClass = "stock" | "etf" | "crypto" | "forex" | "futures" | "options";

export const TRADE_SESSIONS = ["NY", "LO", "PM", "Asia", "Other"] as const;
export type TradeSession = (typeof TRADE_SESSIONS)[number];

export const TRADE_BIASES = ["bullish", "bearish", "neutral"] as const;
export type TradeBias = (typeof TRADE_BIASES)[number];

export const TRADE_RATINGS = ["A+", "A", "B", "C"] as const;
export type TradeRating = (typeof TRADE_RATINGS)[number];

export interface Trade {
  id: string;
  symbol: string;
  assetClass: AssetClass;
  direction: TradeDirection;
  status: TradeStatus;

  entryPrice: number | null;
  exitPrice: number | null;
  quantity: number | null;
  stopLoss: number | null;
  takeProfit: number | null;

  entryAt: string;
  exitAt: string | null;

  emotion: TradeEmotion;
  executionQuality: ExecutionQuality;
  tags: string[];
  notes: string | null;
  screenshotPaths: string[];

  accountId: string | null;
  setupId: string | null;
  session: TradeSession | null;
  newsEvent: string | null;
  isNoTrade: boolean;
  bias: TradeBias | null;
  lessons: string | null;
  rating: TradeRating | null;
  pnlOverride: number | null;
  contracts: number | null;
  rMultipleManual: number | null;

  createdAt: string;
  updatedAt: string;
}

export const SCREENSHOTS_PER_TRADE_MAX = 10;

export interface TradeMetrics {
  outcome: TradeOutcome | null;
  pnl: number | null;
  pnlPercent: number | null;
  rMultiple: number | null;
  riskAmount: number | null;
  holdingMinutes: number | null;
}

export type TradeWithMetrics = Trade & { metrics: TradeMetrics };
