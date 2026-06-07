import type { Trade } from "@/types/trade";
import type { TradeFormValues } from "@/lib/validators";
import { SupabaseTradeRepository } from "@/lib/trades/supabase-repo";

export interface ScreenshotChange {
  added: File[];
  removed: string[];
}

export interface TradeRepository {
  list(): Promise<Trade[]>;
  getById(id: string): Promise<Trade | null>;
  create(input: TradeFormValues, screenshots?: File[]): Promise<Trade>;
  update(
    id: string,
    input: TradeFormValues,
    change?: ScreenshotChange,
  ): Promise<Trade>;
  delete(id: string): Promise<void>;
}

let instance: TradeRepository | null = null;

export function getTradeRepo(): TradeRepository {
  if (!instance) {
    instance = new SupabaseTradeRepository();
  }
  return instance;
}

export const tradeRepo: TradeRepository = {
  list: () => getTradeRepo().list(),
  getById: (id) => getTradeRepo().getById(id),
  create: (input, screenshots) => getTradeRepo().create(input, screenshots),
  update: (id, input, change) => getTradeRepo().update(id, input, change),
  delete: (id) => getTradeRepo().delete(id),
};
