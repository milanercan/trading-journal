import { z } from "zod";

import { AiError, isAiConfigured } from "@/lib/ai/anthropic";
import { generateReview } from "@/lib/ai/review";
import { assertCanStoreReviews, saveReview } from "@/lib/ai/review-repo";
import { MIN_REVIEW_TRADES, selectReviewTrades } from "@/lib/ai/select-trades";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { SupabaseTradeRepository } from "@/lib/trades/supabase-repo";
import { REVIEW_PERIODS, type Review } from "@/types/ai";

export const maxDuration = 300;

const bodySchema = z.object({
  period: z.enum(REVIEW_PERIODS),
  timeZone: z.string().refine((timeZone) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone });
      return true;
    } catch {
      return false;
    }
  }),
});

const fail = (status: number, error: string) => Response.json({ error }, { status });

/**
 * Creates one AI review. This is the only place that spends Anthropic credits,
 * so everything that can go wrong for free is checked first.
 */
export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  // The proxy doesn't cover /api, so the sign-in check has to happen here.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail(401, "Please sign in again.");

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "Invalid request.");
  const { period, timeZone } = body.data;

  if (!isAiConfigured()) {
    return fail(503, "AI reviews need an Anthropic API key. Add ANTHROPIC_API_KEY to .env.local.");
  }

  let trades, setupCodes;
  try {
    await assertCanStoreReviews(supabase);
    trades = selectReviewTrades(
      await new SupabaseTradeRepository(supabase).list(),
      period,
      new Date(),
    );
    const setups = await supabase.from("setups").select("id, code");
    if (setups.error) throw new Error(setups.error.message);
    setupCodes = new Map(setups.data.map((s) => [s.id as string, s.code as string]));
  } catch (cause) {
    return fail(500, cause instanceof Error ? cause.message : "Couldn't load your trades.");
  }
  if (trades.length < MIN_REVIEW_TRADES) {
    return fail(400, `A review needs at least ${MIN_REVIEW_TRADES} trades in this period.`);
  }

  let result;
  try {
    result = await generateReview(trades, setupCodes, timeZone);
  } catch (cause) {
    if (cause instanceof AiError) return fail(502, cause.message);
    throw cause;
  }

  const review: Omit<Review, "id" | "createdAt"> = {
    period,
    tradeCount: trades.length,
    content: result.output,
    model: result.model,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
  };
  // It is paid for at this point, so hand it over even if saving fails.
  let saved = true;
  try {
    await saveReview(supabase, review);
  } catch (cause) {
    console.error("Couldn't save the AI review:", cause);
    saved = false;
  }
  return Response.json({ review, saved });
}
