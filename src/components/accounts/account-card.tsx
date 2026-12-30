import { Pencil } from "lucide-react";

import { pnlTextClass } from "@/components/trades/trade-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/format";
import { computeAggregates } from "@/lib/trades/aggregates";
import { cn } from "@/lib/utils";
import { ACCOUNT_KIND_LABELS, ACCOUNT_STATUS_LABELS, type Account } from "@/types/account";
import type { TradeWithMetrics } from "@/types/trade";

interface AccountCardProps {
  account: Account;
  /** Trades of this account, without no-trade entries. */
  trades: TradeWithMetrics[];
  onEdit: () => void;
}

export function AccountCard({ account, trades, onEdit }: AccountCardProps) {
  const stats = computeAggregates(trades);
  const hasBalance = account.startingBalance !== null;

  return (
    <Card className={cn(account.status !== "active" && "opacity-70")}>
      <CardHeader>
        <CardTitle>{account.name}</CardTitle>
        <div className="flex gap-1.5">
          <Badge variant="secondary">{ACCOUNT_KIND_LABELS[account.kind]}</Badge>
          <Badge variant={account.status === "blown" ? "destructive" : "outline"}>
            {ACCOUNT_STATUS_LABELS[account.status]}
          </Badge>
        </div>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onEdit}
            aria-label={`Edit ${account.name}`}
          >
            <Pencil />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-muted-foreground text-xs">{hasBalance ? "Balance" : "P&L"}</p>
          <p
            className={cn(
              "text-2xl font-semibold tabular-nums",
              !hasBalance && pnlTextClass(stats.totalPnl),
            )}
          >
            {formatCurrency((account.startingBalance ?? 0) + stats.totalPnl)}
          </p>
          {hasBalance && (
            <p className={cn("text-sm tabular-nums", pnlTextClass(stats.totalPnl))}>
              {stats.totalPnl > 0 && "+"}
              {formatCurrency(stats.totalPnl)}
            </p>
          )}
        </div>
        <p className="text-muted-foreground text-xs">
          {stats.totalTrades} trade{stats.totalTrades === 1 ? "" : "s"}
          {stats.winRate !== null && ` · ${formatPercent(stats.winRate)} win rate`}
        </p>
      </CardContent>
    </Card>
  );
}
