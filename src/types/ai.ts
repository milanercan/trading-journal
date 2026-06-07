export type AiAnalysisKind = "trade" | "weekly" | "pattern";

export type AiAnalysisStatus = "pending" | "ready" | "failed";

export interface TradeAnalysisContent {
  kind: "trade";
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  emotionalReadout: string;
  executionScore: number;
}

export interface WeeklyAnalysisContent {
  kind: "weekly";
  weekStart: string;
  weekEnd: string;
  summary: string;
  winRate: number;
  totalPnl: number;
  bestTradeId: string | null;
  worstTradeId: string | null;
  themes: string[];
  recommendations: string[];
}

export type PatternKind =
  | "revenge_trading"
  | "overtrading"
  | "cutting_winners_short"
  | "ignoring_stops"
  | "fomo_entries"
  | "oversizing"
  | "tilt";

export interface PatternAnalysisContent {
  kind: "pattern";
  pattern: PatternKind;
  severity: "low" | "medium" | "high";
  description: string;
  evidenceTradeIds: string[];
  recommendations: string[];
}

export type AiAnalysisContent =
  | TradeAnalysisContent
  | WeeklyAnalysisContent
  | PatternAnalysisContent;

export interface AiAnalysis {
  id: string;
  kind: AiAnalysisKind;
  status: AiAnalysisStatus;

  tradeId: string | null;
  weekStart: string | null;

  content: AiAnalysisContent | null;
  errorMessage: string | null;

  model: string;
  promptTokens: number | null;
  completionTokens: number | null;

  createdAt: string;
  updatedAt: string;
}
