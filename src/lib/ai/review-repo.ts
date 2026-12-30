import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Review, ReviewContent, ReviewPeriod } from "@/types/ai";

const TABLE = "ai_analyses";
const COLUMNS = "id, period, trade_count, content, model, input_tokens, output_tokens, created_at";
const TABLE_MISSING = "PGRST205";

interface ReviewRow {
  id: string;
  period: ReviewPeriod;
  trade_count: number;
  content: ReviewContent;
  model: string;
  input_tokens: number;
  output_tokens: number;
  created_at: string;
}

function rowToReview(row: ReviewRow): Review {
  return {
    id: row.id,
    period: row.period,
    tradeCount: row.trade_count,
    content: row.content,
    model: row.model,
    inputTokens: row.input_tokens,
    outputTokens: row.output_tokens,
    createdAt: row.created_at,
  };
}

function toError(error: { code: string; message: string }): Error {
  if (error.code === TABLE_MISSING) {
    return new Error(
      "The table for AI reviews is missing. Run supabase/0006_ai_analyses.sql in the Supabase SQL Editor.",
    );
  }
  return new Error(error.message);
}

export async function listReviews(
  client: SupabaseClient = getSupabaseBrowserClient(),
): Promise<Review[]> {
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw toError(error);
  return (data as ReviewRow[]).map(rowToReview);
}

/** Throws if reviews can't be stored, so nobody pays for one that would be lost. */
export async function assertCanStoreReviews(client: SupabaseClient): Promise<void> {
  const { error } = await client.from(TABLE).select("id").limit(1);
  if (error) throw toError(error);
}

export async function saveReview(
  client: SupabaseClient,
  review: Omit<Review, "id" | "createdAt">,
): Promise<void> {
  const { error } = await client.from(TABLE).insert({
    period: review.period,
    trade_count: review.tradeCount,
    content: review.content,
    model: review.model,
    input_tokens: review.inputTokens,
    output_tokens: review.outputTokens,
  });
  if (error) throw toError(error);
}
