"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import type { TradeEmotion, TradeWithMetrics } from "@/types/trade";

interface PnlByEmotionProps {
  trades: TradeWithMetrics[];
}

interface EmotionBucket {
  emotion: TradeEmotion;
  label: string;
  totalPnl: number;
  avgPnl: number;
  count: number;
}

export function PnlByEmotion({ trades }: PnlByEmotionProps) {
  const data = useMemo<EmotionBucket[]>(() => {
    const buckets = new Map<TradeEmotion, EmotionBucket>();
    for (const trade of trades) {
      if (trade.status !== "closed" || trade.metrics.pnl === null) continue;
      const existing = buckets.get(trade.emotion) ?? {
        emotion: trade.emotion,
        label: trade.emotion[0].toUpperCase() + trade.emotion.slice(1),
        totalPnl: 0,
        avgPnl: 0,
        count: 0,
      };
      existing.totalPnl += trade.metrics.pnl;
      existing.count += 1;
      buckets.set(trade.emotion, existing);
    }
    return Array.from(buckets.values())
      .map((b) => ({ ...b, avgPnl: b.totalPnl / b.count }))
      .sort((a, b) => b.avgPnl - a.avgPnl);
  }, [trades]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>P&L by emotion</CardTitle>
        <CardDescription>
          Average P&L grouped by the emotion you logged for each trade.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">
            No closed trades yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                tickFormatter={(value: number) => formatCompactCurrency(value)}
              />
              <YAxis
                type="category"
                dataKey="label"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                width={88}
              />
              <Tooltip content={<EmotionTooltip />} cursor={{ fill: "var(--muted)" }} />
              <Bar dataKey="avgPnl" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                {data.map((entry) => (
                  <Cell
                    key={entry.emotion}
                    fill={entry.avgPnl >= 0 ? "var(--chart-1)" : "var(--chart-2)"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

interface TooltipPayloadItem {
  payload: EmotionBucket;
}

function EmotionTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const bucket = payload[0].payload;
  return (
    <div className="bg-popover ring-foreground/10 rounded-md p-2 text-xs ring-1 shadow-md">
      <div className="font-medium">{bucket.label}</div>
      <div className="text-muted-foreground mt-1">
        Avg{" "}
        <span className={bucket.avgPnl >= 0 ? "text-success" : "text-destructive"}>
          {formatCurrency(bucket.avgPnl)}
        </span>{" "}
        · {bucket.count} trade{bucket.count === 1 ? "" : "s"}
      </div>
    </div>
  );
}
