"use client";

import { useState } from "react";

import { pnlTextClass } from "@/components/trades/trade-badges";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, formatPercent } from "@/lib/format";
import { groupPnl, type PnlGroup } from "@/lib/trades/breakdown";
import { cn } from "@/lib/utils";
import type { Setup } from "@/types/setup";
import type { TradeWithMetrics } from "@/types/trade";

const GROUPINGS = ["setup", "session", "emotion"] as const;
type Grouping = (typeof GROUPINGS)[number];

interface PnlBreakdownProps {
  trades: TradeWithMetrics[];
  setups: Setup[];
}

export function PnlBreakdown({ trades, setups }: PnlBreakdownProps) {
  const [grouping, setGrouping] = useState<Grouping>("setup");

  const groups = groupPnl(trades, (trade) => {
    if (grouping === "session") return trade.session ?? "No session";
    if (grouping === "emotion") return trade.emotion;
    return setups.find((s) => s.id === trade.setupId)?.code ?? "No setup";
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>What makes you money</CardTitle>
        <CardDescription>Total P&L by {grouping}.</CardDescription>
        <CardAction>
          <Tabs value={grouping} onValueChange={(next) => setGrouping(next as Grouping)}>
            <TabsList aria-label="Group P&L by">
              {GROUPINGS.map((value) => (
                <TabsTrigger key={value} value={value} className="px-2 capitalize">
                  {value}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent>
        {groups.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">No closed trades yet.</p>
        ) : (
          <GroupRows groups={groups} capitalize={grouping === "emotion"} />
        )}
      </CardContent>
    </Card>
  );
}

function GroupRows({ groups, capitalize }: { groups: PnlGroup[]; capitalize: boolean }) {
  // One shared zero line: losses grow to the left of it, gains to the right.
  const gain = Math.max(0, ...groups.map((g) => g.pnl));
  const loss = Math.max(0, ...groups.map((g) => -g.pnl));
  const span = gain + loss || 1;
  const zero = (loss / span) * 100;

  return (
    <ul className="space-y-4">
      {groups.map((group) => {
        const width = (Math.abs(group.pnl) / span) * 100;
        return (
          <li key={group.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className={cn("truncate font-medium", capitalize && "capitalize")}>
                {group.label}
              </span>
              <span className={cn("font-medium tabular-nums", pnlTextClass(group.pnl))}>
                {formatCurrency(group.pnl)}
              </span>
            </div>
            <div aria-hidden className="relative my-1.5 h-2">
              <div className="bg-border absolute inset-y-0 w-px" style={{ left: `${zero}%` }} />
              <div
                className={cn(
                  "absolute inset-y-0",
                  group.pnl >= 0 ? "bg-chart-1 rounded-r" : "bg-chart-2 rounded-l",
                )}
                style={{ left: `${group.pnl >= 0 ? zero : zero - width}%`, width: `${width}%` }}
              />
            </div>
            <p className="text-muted-foreground text-xs">
              {group.count} trade{group.count === 1 ? "" : "s"}
              {group.winRate !== null && ` · ${formatPercent(group.winRate)} win rate`}
              {" · "}
              {formatCurrency(group.pnl / group.count)} avg
            </p>
          </li>
        );
      })}
    </ul>
  );
}
