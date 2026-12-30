import {
  TRADE_EMOTIONS,
  type Trade,
  type TradeEmotion,
  type TradeWithMetrics,
} from "@/types/trade";

export const ALL = "all";

const DIRECTIONS = ["long", "short"] as const;
const STATUSES = ["open", "closed", "no-trade"] as const;
const OUTCOMES = ["win", "loss", "breakeven"] as const;

export type TradesFilters = {
  search: string;
  account: string;
  setup: string;
  direction: typeof ALL | (typeof DIRECTIONS)[number];
  status: typeof ALL | (typeof STATUSES)[number];
  outcome: typeof ALL | (typeof OUTCOMES)[number];
  emotion: typeof ALL | TradeEmotion;
  tag: string;
};

export const DEFAULT_FILTERS: TradesFilters = {
  search: "",
  account: ALL,
  setup: ALL,
  direction: ALL,
  status: ALL,
  outcome: ALL,
  emotion: ALL,
  tag: ALL,
};

const PARAM_NAMES: Record<keyof TradesFilters, string> = {
  search: "q",
  account: "account",
  setup: "setup",
  direction: "direction",
  status: "status",
  outcome: "outcome",
  emotion: "emotion",
  tag: "tag",
};

/** Falls back to "all" for values the app doesn't know, e.g. from an edited URL. */
function oneOf<T extends string>(value: string | null, allowed: readonly T[]) {
  return allowed.find((option) => option === value) ?? ALL;
}

export function parseFilters(params: { get(name: string): string | null }): TradesFilters {
  const read = (key: keyof TradesFilters) => params.get(PARAM_NAMES[key]);
  return {
    search: read("search") ?? "",
    account: read("account") || ALL,
    setup: read("setup") || ALL,
    direction: oneOf(read("direction"), DIRECTIONS),
    status: oneOf(read("status"), STATUSES),
    outcome: oneOf(read("outcome"), OUTCOMES),
    emotion: oneOf(read("emotion"), TRADE_EMOTIONS),
    tag: read("tag") || ALL,
  };
}

/** Query string with only the active filters, "" when none are set. */
export function serializeFilters(filters: TradesFilters): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(PARAM_NAMES) as Array<keyof TradesFilters>) {
    if (filters[key] !== DEFAULT_FILTERS[key]) params.set(PARAM_NAMES[key], filters[key]);
  }
  return params.toString();
}

/** `q` must be trimmed and lower case. */
export function matchesSearch(trade: Trade, q: string): boolean {
  return [trade.symbol, trade.notes, trade.lessons, trade.newsEvent, ...trade.tags].some((text) =>
    text?.toLowerCase().includes(q),
  );
}

export function applyFilters(
  trades: TradeWithMetrics[],
  filters: TradesFilters,
): TradeWithMetrics[] {
  const q = filters.search.trim().toLowerCase();
  const matches = (filter: string, value: string | null) => filter === ALL || filter === value;

  return trades.filter((t) => {
    if (q && !matchesSearch(t, q)) return false;
    // No-trade entries store a default direction and emotion the user never chose.
    return (
      matches(filters.account, t.accountId) &&
      matches(filters.setup, t.setupId) &&
      matches(filters.direction, t.isNoTrade ? null : t.direction) &&
      matches(filters.status, t.isNoTrade ? "no-trade" : t.status) &&
      matches(filters.outcome, t.metrics.outcome) &&
      matches(filters.emotion, t.isNoTrade ? null : t.emotion) &&
      (filters.tag === ALL || t.tags.includes(filters.tag))
    );
  });
}
