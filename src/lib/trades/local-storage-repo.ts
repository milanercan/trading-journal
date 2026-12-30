import type { Trade, ExecutionQuality } from "@/types/trade";
import type { TradeFormValues } from "@/lib/validators";
import type { TradeRepository } from "@/lib/trades/repo";
import { fixtureTrades } from "@/lib/trades/fixtures";

const STORAGE_KEY = "tj.trades.v1";

function ensureBrowser(): Storage {
  if (typeof window === "undefined") {
    throw new Error(
      "LocalStorageTradeRepository can only be used from a Client Component.",
    );
  }
  return window.localStorage;
}

function generateId(): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `trd_${Date.now().toString(36)}_${random}`;
}

function localDatetimeToIso(value: string): string {
  return new Date(value).toISOString();
}

function applyFormValues(
  base: Pick<Trade, "id" | "createdAt"> | null,
  input: TradeFormValues,
): Trade {
  const now = new Date().toISOString();
  return {
    id: base?.id ?? generateId(),
    symbol: input.symbol,
    assetClass: input.assetClass,
    direction: input.direction,
    status: input.status,
    entryPrice: null,
    exitPrice: null,
    quantity: null,
    stopLoss: null,
    takeProfit: null,
    entryAt: localDatetimeToIso(input.entryAt),
    exitAt: input.exitAt ? localDatetimeToIso(input.exitAt) : null,
    emotion: input.emotion,
    executionQuality: input.executionQuality as ExecutionQuality,
    tags: input.tags,
    notes: input.notes,
    screenshotPaths: [],
    accountId: input.accountId,
    setupId: input.setupId,
    session: input.session,
    newsEvent: input.newsEvent,
    isNoTrade: input.isNoTrade,
    bias: input.bias,
    lessons: input.lessons,
    rating: input.rating,
    pnlOverride: input.pnlOverride,
    contracts: input.contracts,
    rMultipleManual: input.rMultipleManual,
    createdAt: base?.createdAt ?? now,
    updatedAt: now,
  };
}

export class LocalStorageTradeRepository implements TradeRepository {
  private read(): Trade[] {
    const storage = ensureBrowser();
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = [...fixtureTrades];
      storage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error("not an array");
      return parsed as Trade[];
    } catch {
      const seed = [...fixtureTrades];
      storage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
  }

  private write(trades: Trade[]): void {
    const storage = ensureBrowser();
    storage.setItem(STORAGE_KEY, JSON.stringify(trades));
  }

  async list(): Promise<Trade[]> {
    return this.read();
  }

  async getById(id: string): Promise<Trade | null> {
    return this.read().find((trade) => trade.id === id) ?? null;
  }

  async create(input: TradeFormValues): Promise<Trade> {
    const trades = this.read();
    const trade = applyFormValues(null, input);
    trades.push(trade);
    this.write(trades);
    return trade;
  }

  async update(id: string, input: TradeFormValues): Promise<Trade> {
    const trades = this.read();
    const index = trades.findIndex((trade) => trade.id === id);
    if (index === -1) {
      throw new Error(`Trade ${id} not found`);
    }
    const updated = applyFormValues(trades[index], input);
    trades[index] = updated;
    this.write(trades);
    return updated;
  }

  async delete(id: string): Promise<void> {
    const trades = this.read();
    this.write(trades.filter((trade) => trade.id !== id));
  }

  async reset(): Promise<void> {
    const storage = ensureBrowser();
    storage.removeItem(STORAGE_KEY);
  }
}
