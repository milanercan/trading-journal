import type { Trade, TradeWithMetrics } from "@/types/trade";

export interface CalendarDay {
  /** Local date as YYYY-MM-DD. */
  key: string;
  date: Date;
  inMonth: boolean;
  /** Everything logged on this day, including open and no-trade entries. */
  trades: TradeWithMetrics[];
  /** Real trades only, without no-trade entries. */
  tradeCount: number;
  /** Sum of closed trades, or null when nothing was closed. */
  pnl: number | null;
}

/** The moment a trade counts for: when it closed, or its entry otherwise. */
export function tradeDate(trade: Pick<Trade, "status" | "entryAt" | "exitAt">): string {
  return trade.status === "closed" ? (trade.exitAt ?? trade.entryAt) : trade.entryAt;
}

export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Full weeks (Monday first) covering the month that `month` falls in. */
export function buildMonth(trades: TradeWithMetrics[], month: Date): CalendarDay[] {
  const byDay = new Map<string, TradeWithMetrics[]>();
  for (const trade of trades) {
    const key = dayKey(new Date(tradeDate(trade)));
    byDay.set(key, [...(byDay.get(key) ?? []), trade]);
  }

  const year = month.getFullYear();
  const index = month.getMonth();
  const leading = (new Date(year, index, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, index + 1, 0).getDate();
  const total = Math.ceil((leading + daysInMonth) / 7) * 7;

  return Array.from({ length: total }, (_, i) => {
    const date = new Date(year, index, 1 - leading + i);
    const key = dayKey(date);
    const dayTrades = byDay.get(key) ?? [];
    const results = dayTrades.map((t) => t.metrics.pnl).filter((pnl) => pnl !== null);
    return {
      key,
      date,
      inMonth: date.getMonth() === index,
      trades: dayTrades,
      tradeCount: dayTrades.filter((t) => !t.isNoTrade).length,
      pnl: results.length > 0 ? results.reduce((sum, pnl) => sum + pnl, 0) : null,
    };
  });
}
