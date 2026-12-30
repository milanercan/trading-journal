import type { TradeFormInput } from "@/lib/validators";
import { TRADE_EMOTIONS, type Trade } from "@/types/trade";

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export const EMOTION_OPTIONS = TRADE_EMOTIONS.map((value) => ({
  value,
  label: capitalize(value),
}));

function nowLocalDatetime(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function isoToLocalDatetime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function numToInput(value: number | null): string {
  return value === null || value === undefined ? "" : String(value);
}

export function buildDefaultValues(initial?: Trade): TradeFormInput {
  if (!initial) {
    return {
      symbol: "",
      assetClass: "futures",
      direction: "long",
      status: "closed",
      accountId: "",
      setupId: "",
      entryAt: nowLocalDatetime(),
      exitAt: nowLocalDatetime(),
      pnlOverride: "" as unknown as number,
      contracts: "" as unknown as number,
      rMultipleManual: "" as unknown as number,
      isNoTrade: false,
      rating: "" as unknown as undefined,
      session: "" as unknown as undefined,
      bias: "" as unknown as undefined,
      newsEvent: "",
      emotion: "calm",
      executionQuality: 3 as unknown as number,
      tags: [],
      notes: "",
      lessons: "",
    };
  }

  return {
    symbol: initial.symbol,
    assetClass: initial.assetClass,
    direction: initial.direction,
    status: initial.status,
    accountId: initial.accountId ?? "",
    setupId: initial.setupId ?? "",
    entryAt: isoToLocalDatetime(initial.entryAt),
    exitAt: isoToLocalDatetime(initial.exitAt),
    pnlOverride: numToInput(initial.pnlOverride) as unknown as number,
    contracts: numToInput(initial.contracts) as unknown as number,
    rMultipleManual: numToInput(initial.rMultipleManual) as unknown as number,
    isNoTrade: initial.isNoTrade,
    rating: (initial.rating ?? "") as unknown as undefined,
    session: (initial.session ?? "") as unknown as undefined,
    bias: (initial.bias ?? "") as unknown as undefined,
    newsEvent: initial.newsEvent ?? "",
    emotion: initial.emotion,
    executionQuality: initial.executionQuality as unknown as number,
    tags: initial.tags,
    notes: initial.notes ?? "",
    lessons: initial.lessons ?? "",
  };
}
