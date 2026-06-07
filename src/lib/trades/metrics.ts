import type {
  Trade,
  TradeMetrics,
  TradeOutcome,
  TradeWithMetrics,
} from "@/types/trade";

const BREAKEVEN_EPSILON = 0.005;

function computeOutcome(pnl: number): TradeOutcome {
  if (Math.abs(pnl) < BREAKEVEN_EPSILON) return "breakeven";
  return pnl > 0 ? "win" : "loss";
}

function computeRiskAmount(trade: Trade): number | null {
  if (trade.entryPrice === null || trade.stopLoss === null || trade.quantity === null) {
    return null;
  }
  return Math.abs(trade.entryPrice - trade.stopLoss) * trade.quantity;
}

function computeHoldingMinutes(trade: Trade): number | null {
  if (!trade.exitAt) return null;
  return Math.max(
    0,
    Math.round((Date.parse(trade.exitAt) - Date.parse(trade.entryAt)) / 60000),
  );
}

export function computeMetrics(trade: Trade): TradeMetrics {
  if (trade.isNoTrade) {
    return {
      outcome: null,
      pnl: null,
      pnlPercent: null,
      rMultiple: null,
      riskAmount: null,
      holdingMinutes: null,
    };
  }

  // Direct-P&L path (futures workflow): trust pnl_override when present.
  if (trade.pnlOverride !== null) {
    const pnl = trade.pnlOverride;
    return {
      outcome: trade.status === "closed" ? computeOutcome(pnl) : null,
      pnl: trade.status === "closed" ? pnl : null,
      pnlPercent: null,
      rMultiple: trade.rMultipleManual ?? null,
      riskAmount: computeRiskAmount(trade),
      holdingMinutes: computeHoldingMinutes(trade),
    };
  }

  // Classic stock-style path needs the full trio.
  const hasClassicInputs =
    trade.entryPrice !== null && trade.exitPrice !== null && trade.quantity !== null;

  if (trade.status === "open" || !hasClassicInputs) {
    return {
      outcome: null,
      pnl: null,
      pnlPercent: null,
      rMultiple: trade.rMultipleManual ?? null,
      riskAmount: computeRiskAmount(trade),
      holdingMinutes: null,
    };
  }

  const entryPrice = trade.entryPrice!;
  const exitPrice = trade.exitPrice!;
  const quantity = trade.quantity!;

  const directionSign = trade.direction === "long" ? 1 : -1;
  const perUnit = (exitPrice - entryPrice) * directionSign;
  const pnl = perUnit * quantity;
  const pnlPercent = (perUnit / entryPrice) * 100;

  const riskAmount = computeRiskAmount(trade);
  const computedR = riskAmount && riskAmount > 0 ? pnl / riskAmount : null;
  const rMultiple = trade.rMultipleManual ?? computedR;

  return {
    outcome: computeOutcome(pnl),
    pnl,
    pnlPercent,
    rMultiple,
    riskAmount,
    holdingMinutes: computeHoldingMinutes(trade),
  };
}

export function withMetrics(trade: Trade): TradeWithMetrics {
  return { ...trade, metrics: computeMetrics(trade) };
}

export function withMetricsAll(trades: Trade[]): TradeWithMetrics[] {
  return trades.map(withMetrics);
}
