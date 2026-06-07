import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  ExecutionQuality,
  Trade,
  TradeBias,
  TradeRating,
  TradeSession,
} from "@/types/trade";
import type { TradeFormValues } from "@/lib/validators";
import type { ScreenshotChange, TradeRepository } from "@/lib/trades/repo";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { generateTradeId } from "@/lib/trades/id";
import {
  removeScreenshots,
  uploadScreenshots,
} from "@/lib/storage/screenshots";

const TABLE = "trades";

interface TradeRow {
  id: string;
  symbol: string;
  asset_class: Trade["assetClass"];
  direction: Trade["direction"];
  status: Trade["status"];
  entry_price: number | string | null;
  exit_price: number | string | null;
  quantity: number | string | null;
  stop_loss: number | string | null;
  take_profit: number | string | null;
  entry_at: string;
  exit_at: string | null;
  emotion: Trade["emotion"];
  execution_quality: number;
  tags: string[] | null;
  notes: string | null;
  screenshot_paths: string[] | null;
  account_id: string | null;
  setup_id: string | null;
  session: TradeSession | null;
  news_event: string | null;
  is_no_trade: boolean | null;
  bias: TradeBias | null;
  lessons: string | null;
  rating: TradeRating | null;
  pnl_override: number | string | null;
  contracts: number | string | null;
  r_multiple_manual: number | string | null;
  created_at: string;
  updated_at: string;
}

function nullableNumber(value: number | string | null): number | null {
  return value === null ? null : Number(value);
}

function rowToTrade(row: TradeRow): Trade {
  return {
    id: row.id,
    symbol: row.symbol,
    assetClass: row.asset_class,
    direction: row.direction,
    status: row.status,
    entryPrice: nullableNumber(row.entry_price),
    exitPrice: nullableNumber(row.exit_price),
    quantity: nullableNumber(row.quantity),
    stopLoss: nullableNumber(row.stop_loss),
    takeProfit: nullableNumber(row.take_profit),
    entryAt: row.entry_at,
    exitAt: row.exit_at,
    emotion: row.emotion,
    executionQuality: row.execution_quality as ExecutionQuality,
    tags: row.tags ?? [],
    notes: row.notes,
    screenshotPaths: row.screenshot_paths ?? [],
    accountId: row.account_id,
    setupId: row.setup_id,
    session: row.session,
    newsEvent: row.news_event,
    isNoTrade: row.is_no_trade ?? false,
    bias: row.bias,
    lessons: row.lessons,
    rating: row.rating,
    pnlOverride: nullableNumber(row.pnl_override),
    contracts: nullableNumber(row.contracts),
    rMultipleManual: nullableNumber(row.r_multiple_manual),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function localDatetimeToIso(value: string): string {
  return new Date(value).toISOString();
}

// Columns the trade form writes. Account/setup are deferred to Phase B, so they
// stay out. Stock-style price fields are no longer collected by the form and are
// always written as null (kept nullable in the schema for cross-market trades).
type FormColumns = Omit<
  TradeRow,
  | "id"
  | "screenshot_paths"
  | "created_at"
  | "updated_at"
  | "account_id"
  | "setup_id"
>;

function formToColumns(input: TradeFormValues): FormColumns {
  return {
    symbol: input.symbol,
    asset_class: input.assetClass,
    direction: input.direction,
    status: input.status,
    entry_price: null,
    exit_price: null,
    quantity: null,
    stop_loss: null,
    take_profit: null,
    entry_at: localDatetimeToIso(input.entryAt),
    exit_at: input.exitAt ? localDatetimeToIso(input.exitAt) : null,
    emotion: input.emotion,
    execution_quality: input.executionQuality,
    tags: input.tags,
    notes: input.notes,
    session: input.session,
    news_event: input.newsEvent,
    is_no_trade: input.isNoTrade,
    bias: input.bias,
    lessons: input.lessons,
    rating: input.rating,
    pnl_override: input.pnlOverride,
    contracts: input.contracts,
    r_multiple_manual: input.rMultipleManual,
  };
}

async function safeRemove(
  client: SupabaseClient,
  paths: string[],
): Promise<void> {
  if (paths.length === 0) return;
  try {
    await removeScreenshots(paths, client);
  } catch (cause) {
    console.warn("Failed to remove screenshots:", paths, cause);
  }
}

export class SupabaseTradeRepository implements TradeRepository {
  private readonly client: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.client = client ?? getSupabaseBrowserClient();
  }

  async list(): Promise<Trade[]> {
    const { data, error } = await this.client
      .from(TABLE)
      .select("*")
      .order("entry_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (data as TradeRow[] | null)?.map(rowToTrade) ?? [];
  }

  async getById(id: string): Promise<Trade | null> {
    const { data, error } = await this.client
      .from(TABLE)
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;
    return rowToTrade(data as TradeRow);
  }

  async create(input: TradeFormValues, screenshots?: File[]): Promise<Trade> {
    const id = generateTradeId();

    const uploaded = screenshots && screenshots.length > 0
      ? await uploadScreenshots(screenshots, id, this.client)
      : [];

    const { data, error } = await this.client
      .from(TABLE)
      .insert({ id, ...formToColumns(input), screenshot_paths: uploaded })
      .select("*")
      .single();

    if (error || !data) {
      if (uploaded.length > 0) await safeRemove(this.client, uploaded);
      throw new Error(error?.message ?? "Supabase returned no data");
    }

    return rowToTrade(data as TradeRow);
  }

  async update(
    id: string,
    input: TradeFormValues,
    change?: ScreenshotChange,
  ): Promise<Trade> {
    const patch: Record<string, unknown> = { ...formToColumns(input) };
    let pathsToCleanup: string[] = [];

    if (change && (change.added.length > 0 || change.removed.length > 0)) {
      const { data: existing, error: selectError } = await this.client
        .from(TABLE)
        .select("screenshot_paths")
        .eq("id", id)
        .maybeSingle();

      if (selectError) throw new Error(selectError.message);
      const currentPaths = (existing?.screenshot_paths as string[] | null) ?? [];

      const removedSet = new Set(change.removed);
      const kept = currentPaths.filter((p) => !removedSet.has(p));

      const uploaded = change.added.length > 0
        ? await uploadScreenshots(change.added, id, this.client)
        : [];

      patch.screenshot_paths = [...kept, ...uploaded];
      pathsToCleanup = currentPaths.filter((p) => removedSet.has(p));
    }

    const { data, error } = await this.client
      .from(TABLE)
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Supabase returned no data");
    }

    if (pathsToCleanup.length > 0) await safeRemove(this.client, pathsToCleanup);

    return rowToTrade(data as TradeRow);
  }

  async delete(id: string): Promise<void> {
    const { data: existing, error: selectError } = await this.client
      .from(TABLE)
      .select("screenshot_paths")
      .eq("id", id)
      .maybeSingle();

    if (selectError) throw new Error(selectError.message);
    const paths = (existing?.screenshot_paths as string[] | null) ?? [];

    const { error } = await this.client.from(TABLE).delete().eq("id", id);
    if (error) throw new Error(error.message);

    if (paths.length > 0) await safeRemove(this.client, paths);
  }
}
