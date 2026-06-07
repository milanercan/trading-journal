import type { TradeWithMetrics } from "@/types/trade";

export interface TradeAggregates {
  totalTrades: number;
  closedTrades: number;
  openTrades: number;
  wins: number;
  losses: number;
  breakevens: number;
  winRate: number | null;
  totalPnl: number;
  avgRMultiple: number | null;
  avgWin: number | null;
  avgLoss: number | null;
  expectancy: number | null;
  bestTrade: TradeWithMetrics | null;
  worstTrade: TradeWithMetrics | null;
}

export function computeAggregates(trades: TradeWithMetrics[]): TradeAggregates {
  const closed = trades.filter((t) => t.status === "closed" && t.metrics.pnl !== null);
  const open = trades.filter((t) => t.status === "open");

  const wins = closed.filter((t) => t.metrics.outcome === "win");
  const losses = closed.filter((t) => t.metrics.outcome === "loss");
  const breakevens = closed.filter((t) => t.metrics.outcome === "breakeven");

  const totalPnl = closed.reduce((sum, t) => sum + (t.metrics.pnl ?? 0), 0);

  const decisive = wins.length + losses.length;
  const winRate = decisive > 0 ? (wins.length / decisive) * 100 : null;

  const rMultiples = closed
    .map((t) => t.metrics.rMultiple)
    .filter((r): r is number => r !== null);
  const avgRMultiple =
    rMultiples.length > 0
      ? rMultiples.reduce((sum, r) => sum + r, 0) / rMultiples.length
      : null;

  const avgWin =
    wins.length > 0
      ? wins.reduce((sum, t) => sum + (t.metrics.pnl ?? 0), 0) / wins.length
      : null;
  const avgLoss =
    losses.length > 0
      ? losses.reduce((sum, t) => sum + (t.metrics.pnl ?? 0), 0) / losses.length
      : null;

  const expectancy =
    winRate !== null && avgWin !== null && avgLoss !== null
      ? (winRate / 100) * avgWin + (1 - winRate / 100) * avgLoss
      : null;

  let bestTrade: TradeWithMetrics | null = null;
  let worstTrade: TradeWithMetrics | null = null;
  for (const trade of closed) {
    const pnl = trade.metrics.pnl ?? 0;
    if (!bestTrade || pnl > (bestTrade.metrics.pnl ?? 0)) bestTrade = trade;
    if (!worstTrade || pnl < (worstTrade.metrics.pnl ?? 0)) worstTrade = trade;
  }

  return {
    totalTrades: trades.length,
    closedTrades: closed.length,
    openTrades: open.length,
    wins: wins.length,
    losses: losses.length,
    breakevens: breakevens.length,
    winRate,
    totalPnl,
    avgRMultiple,
    avgWin,
    avgLoss,
    expectancy,
    bestTrade,
    worstTrade,
  };
}
