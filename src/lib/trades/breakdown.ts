import type { TradeWithMetrics } from "@/types/trade";

export interface PnlGroup {
  label: string;
  count: number;
  pnl: number;
  /** Wins out of wins and losses, null if every trade was breakeven. */
  winRate: number | null;
}

/** Sums closed trades per label, best group first. */
export function groupPnl(
  trades: TradeWithMetrics[],
  labelOf: (trade: TradeWithMetrics) => string,
): PnlGroup[] {
  const groups = new Map<string, { count: number; pnl: number; wins: number; losses: number }>();
  for (const trade of trades) {
    const { pnl, outcome } = trade.metrics;
    if (pnl === null) continue;
    const label = labelOf(trade);
    const group = groups.get(label) ?? { count: 0, pnl: 0, wins: 0, losses: 0 };
    group.count += 1;
    group.pnl += pnl;
    if (outcome === "win") group.wins += 1;
    if (outcome === "loss") group.losses += 1;
    groups.set(label, group);
  }
  return Array.from(groups, ([label, { count, pnl, wins, losses }]) => ({
    label,
    count,
    pnl,
    winRate: wins + losses > 0 ? (wins / (wins + losses)) * 100 : null,
  })).sort((a, b) => b.pnl - a.pnl);
}
