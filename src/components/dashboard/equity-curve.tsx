"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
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
import { formatCompactCurrency, formatCurrency, formatDate } from "@/lib/format";
import type { TradeWithMetrics } from "@/types/trade";

interface EquityCurveProps {
  trades: TradeWithMetrics[];
}

interface EquityPoint {
  exitAt: string;
  label: string;
  pnl: number;
  cumulative: number;
}

export function EquityCurve({ trades }: EquityCurveProps) {
  const data = useMemo<EquityPoint[]>(() => {
    const closed = trades
      .filter((t) => t.status === "closed" && t.exitAt && t.metrics.pnl !== null)
      .sort((a, b) => Date.parse(a.exitAt!) - Date.parse(b.exitAt!));

    let running = 0;
    return closed.map((t) => {
      running += t.metrics.pnl ?? 0;
      return {
        exitAt: t.exitAt!,
        label: formatDate(t.exitAt),
        pnl: t.metrics.pnl ?? 0,
        cumulative: running,
      };
    });
  }, [trades]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Equity curve</CardTitle>
        <CardDescription>
          Cumulative P&L across all closed trades, ordered by exit date.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">
            No closed trades yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="equity-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                interval="preserveStartEnd"
                minTickGap={32}
              />
              <YAxis
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                tickFormatter={(value: number) => formatCompactCurrency(value)}
                width={56}
              />
              <Tooltip content={<EquityTooltip />} />
              <Area
                type="monotone"
                dataKey="cumulative"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill="url(#equity-gradient)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

interface TooltipPayloadItem {
  payload: EquityPoint;
}

function EquityTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div className="bg-popover ring-foreground/10 rounded-md p-2 text-xs ring-1 shadow-md">
      <div className="text-muted-foreground">{point.label}</div>
      <div className="mt-1 flex items-center gap-3">
        <span>
          Trade{" "}
          <span className={point.pnl >= 0 ? "text-success" : "text-destructive"}>
            {formatCurrency(point.pnl)}
          </span>
        </span>
        <span className="text-muted-foreground">
          Equity{" "}
          <span
            className={
              point.cumulative >= 0 ? "text-foreground" : "text-destructive"
            }
          >
            {formatCurrency(point.cumulative)}
          </span>
        </span>
      </div>
    </div>
  );
}
