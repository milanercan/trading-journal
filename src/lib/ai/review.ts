import { z } from "zod";

import { complete, type Completion } from "@/lib/ai/anthropic";
import { computeAggregates } from "@/lib/trades/aggregates";
import { groupPnl } from "@/lib/trades/breakdown";
import { withMetricsAll } from "@/lib/trades/metrics";
import type { ReviewContent } from "@/types/ai";
import type { Trade, TradeWithMetrics } from "@/types/trade";

const findingSchema = z.object({
  title: z.string().describe("A few words"),
  detail: z.string().describe("Two or three sentences with concrete numbers"),
  trades: z.array(z.number().int()).describe("The `n` of every trade that supports this"),
});

const reviewSchema = z.object({
  summary: z.string().describe("Two or three sentences: the most important takeaway first"),
  strengths: z.array(findingSchema),
  mistakes: z.array(findingSchema),
  next_steps: z.array(z.string()).describe("Rules the trader can follow in the next session"),
});

const SYSTEM = `You review the journal of a discretionary futures trader and point out patterns they may not see themselves.

You get statistics that were already computed, and the individual trades as JSON. P&L is in US dollars, r is the result in multiples of the risk. An entry with no_trade is a session the trader watched without taking a position.

What makes a review useful:
- Look for patterns across several trades: what the losing trades share, what the winning trades share, and lessons the trader wrote down but then ignored. Notes and lessons are the richest source.
- Report at most three strengths and three mistakes, the costliest or most frequent first. Report fewer when the data doesn't support more; an empty list is fine.
- Base every finding on at least two trades and list their numbers. Say so plainly when a sample is too small to be sure.
- Use the given statistics instead of adding numbers up yourself.
- Give one to three next steps, each specific enough to check after the session.
- Judge the process, not only the result: a loss that followed the plan is not a mistake.
- Emotion "calm" and execution 3 are the form's defaults, so on their own they say little.

Stick to the trader's behaviour and process. Don't predict markets and don't recommend trades or instruments.

Write to the trader directly, in plain words, in the language most of the notes and lessons are written in. Use English if there are none. Refer to trades by date and symbol in the text, never by their number.`;

function describeStats(trades: TradeWithMetrics[], setupCode: (trade: Trade) => string | null) {
  const stats = computeAggregates(trades.filter((t) => !t.isNoTrade));
  const by = (labelOf: (trade: TradeWithMetrics) => string) =>
    groupPnl(trades, labelOf).map(({ label, count, pnl, winRate }) => ({
      label,
      trades: count,
      pnl: round(pnl),
      win_rate_percent: round(winRate),
    }));
  return {
    closed_trades: stats.closedTrades,
    total_pnl: round(stats.totalPnl),
    win_rate_percent: round(stats.winRate),
    average_win: round(stats.avgWin),
    average_loss: round(stats.avgLoss),
    average_r: round(stats.avgRMultiple),
    by_setup: by((t) => setupCode(t) ?? "none"),
    by_session: by((t) => t.session ?? "none"),
    by_emotion: by((t) => t.emotion),
  };
}

function round(value: number | null): number | null {
  return value === null ? null : Math.round(value * 100) / 100;
}

/** Drops empty fields, so the model only sees (and we only pay for) what was filled in. */
function compact(values: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([, value]) =>
        value !== null && value !== false && !(Array.isArray(value) && value.length === 0),
    ),
  );
}

export function buildReviewPrompt(
  trades: Trade[],
  setupCodes: Map<string, string>,
  timeZone: string,
): string {
  const entered = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const setupCode = (trade: Trade) =>
    (trade.setupId !== null && setupCodes.get(trade.setupId)) || null;
  const withMetrics = withMetricsAll(trades);

  const rows = withMetrics.map((trade, index) =>
    compact({
      n: index + 1,
      entered: entered.format(new Date(trade.entryAt)),
      symbol: trade.symbol,
      no_trade: trade.isNoTrade,
      // A no-trade stores default values here that the trader never chose.
      direction: trade.isNoTrade ? null : trade.direction,
      emotion: trade.isNoTrade ? null : trade.emotion,
      execution_1_to_5: trade.isNoTrade ? null : trade.executionQuality,
      pnl: trade.metrics.pnl,
      r: trade.metrics.rMultiple,
      contracts: trade.contracts,
      held_minutes: trade.metrics.holdingMinutes,
      setup: setupCode(trade),
      session: trade.session,
      setup_rating: trade.rating,
      bias: trade.bias,
      news: trade.newsEvent,
      tags: trade.tags,
      notes: trade.notes,
      lessons: trade.lessons,
    }),
  );

  return `<statistics>
${JSON.stringify(describeStats(withMetrics, setupCode))}
</statistics>

<trades order="newest first">
${rows.map((row) => JSON.stringify(row)).join("\n")}
</trades>

Review these trades.`;
}

export async function generateReview(
  trades: Trade[],
  setupCodes: Map<string, string>,
  timeZone: string,
): Promise<Completion<ReviewContent>> {
  const { output, ...usage } = await complete({
    system: SYSTEM,
    prompt: buildReviewPrompt(trades, setupCodes, timeZone),
    schema: reviewSchema,
  });

  const toFinding = (finding: z.infer<typeof findingSchema>) => ({
    title: finding.title,
    detail: finding.detail,
    // Numbers that don't exist are dropped instead of linking to nothing.
    tradeIds: [...new Set(finding.trades)].flatMap((n) => trades[n - 1]?.id ?? []),
  });

  return {
    ...usage,
    output: {
      summary: output.summary,
      strengths: output.strengths.map(toFinding),
      mistakes: output.mistakes.map(toFinding),
      nextSteps: output.next_steps,
    },
  };
}
