import type { ReviewPeriod } from "@/types/ai";
import type { Trade } from "@/types/trade";

/** Fewer trades than this can't show a pattern, so they aren't worth the credits. */
export const MIN_REVIEW_TRADES = 5;
/** Keeps the cost of a single review predictable. */
export const MAX_REVIEW_TRADES = 100;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The finished trades and no-trades of a period, newest first. */
export function selectReviewTrades(trades: Trade[], period: ReviewPeriod, now: Date): Trade[] {
  const from = period === "all" ? -Infinity : now.getTime() - Number(period) * DAY_MS;
  return trades
    .filter((t) => (t.isNoTrade || t.status === "closed") && Date.parse(t.entryAt) >= from)
    .sort((a, b) => Date.parse(b.entryAt) - Date.parse(a.entryAt))
    .slice(0, MAX_REVIEW_TRADES);
}
