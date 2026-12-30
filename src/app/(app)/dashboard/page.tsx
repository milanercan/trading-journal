"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, DollarSign, Percent, Target } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { EquityCurve } from "@/components/dashboard/equity-curve";
import { PnlByEmotion } from "@/components/dashboard/pnl-by-emotion";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  TradeDirectionBadge,
  TradeOutcomeBadge,
  pnlTextClass,
} from "@/components/trades/trade-badges";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
  formatRMultiple,
  formatRelativeFromNowOr,
} from "@/lib/format";
import { useAccounts } from "@/hooks/use-accounts";
import { useTrades } from "@/hooks/use-trades";
import { computeAggregates } from "@/lib/trades/aggregates";
import { withMetricsAll } from "@/lib/trades/metrics";

const ALL_ACCOUNTS = "all";

export default function DashboardPage() {
  const { trades: raw, loading, error, retry } = useTrades();
  const { accounts } = useAccounts();
  const [accountId, setAccountId] = useState(ALL_ACCOUNTS);

  const accountOptions = [
    { value: ALL_ACCOUNTS, label: "All accounts" },
    ...(accounts ?? []).map((a) => ({ value: a.id, label: a.name })),
  ];

  const view = useMemo(() => {
    if (!raw) return null;
    const trades = withMetricsAll(
      raw.filter((t) => !t.isNoTrade && (accountId === ALL_ACCOUNTS || t.accountId === accountId)),
    );
    const stats = computeAggregates(trades);
    const recentClosed = trades
      .filter((t) => t.status === "closed")
      .sort((a, b) => Date.parse(b.exitAt ?? b.entryAt) - Date.parse(a.exitAt ?? a.entryAt))
      .slice(0, 5);
    const openPositions = trades
      .filter((t) => t.status === "open")
      .sort((a, b) => Date.parse(b.entryAt) - Date.parse(a.entryAt));
    return { trades, stats, recentClosed, openPositions };
  }, [raw, accountId]);

  return (
    <div className="flex flex-1 flex-col gap-8 p-6 lg:p-8">
      <PageHeader
        title="Dashboard"
        description="Your performance at a glance — P&L, win rate, average R, and what's still on the table."
        action={
          accounts &&
          accounts.length > 0 && (
            <Select
              items={accountOptions}
              value={accountId}
              onValueChange={(next) => setAccountId(next ?? ALL_ACCOUNTS)}
            >
              <SelectTrigger aria-label="Account">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {accountOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        }
      />

      {error ? (
        <LoadError title="Couldn't load your trades" error={error} onRetry={retry} />
      ) : loading || !view ? (
        <DashboardSkeleton />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total P&L"
              value={formatCurrency(view.stats.totalPnl)}
              hint={`${view.stats.closedTrades} closed trade${view.stats.closedTrades === 1 ? "" : "s"}`}
              icon={DollarSign}
              valueClassName={pnlTextClass(view.stats.totalPnl)}
            />
            <StatCard
              label="Win rate"
              value={view.stats.winRate !== null ? formatPercent(view.stats.winRate) : "—"}
              hint={`${view.stats.wins}W · ${view.stats.losses}L${view.stats.breakevens ? ` · ${view.stats.breakevens} BE` : ""}`}
              icon={Percent}
            />
            <StatCard
              label="Avg R"
              value={formatRMultiple(view.stats.avgRMultiple)}
              hint={
                view.stats.expectancy !== null
                  ? `Expectancy ${formatCurrency(view.stats.expectancy)} / trade`
                  : "Set stops to compute R"
              }
              icon={Target}
              valueClassName={pnlTextClass(view.stats.avgRMultiple)}
            />
            <StatCard
              label="Open positions"
              value={String(view.stats.openTrades)}
              hint={`${view.stats.totalTrades} trades logged total`}
              icon={Activity}
            />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <EquityCurve trades={view.trades} />
            <PnlByEmotion trades={view.trades} />
          </section>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>Recent closed trades</CardTitle>
                <CardDescription>Your last five completed positions.</CardDescription>
                <CardAction>
                  <Link href="/trades" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                    View all
                    <ArrowRight />
                  </Link>
                </CardAction>
              </CardHeader>
              <CardContent className="px-0">
                {view.recentClosed.length === 0 ? (
                  <p className="text-muted-foreground px-4 pb-4 text-sm">No closed trades yet.</p>
                ) : (
                  <ul className="divide-y">
                    {view.recentClosed.map((trade) => (
                      <li key={trade.id}>
                        <Link
                          href={`/trades/${trade.id}`}
                          className="hover:bg-muted/50 flex items-center justify-between gap-4 px-4 py-3 transition-colors"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{trade.symbol}</span>
                              <TradeDirectionBadge direction={trade.direction} />
                            </div>
                            <p className="text-muted-foreground mt-1 text-xs">
                              {formatRelativeFromNowOr(trade.exitAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <TradeOutcomeBadge outcome={trade.metrics.outcome} />
                            <div className="w-24 text-right">
                              <div
                                className={`font-medium tabular-nums ${pnlTextClass(trade.metrics.pnl)}`}
                              >
                                {formatCurrency(trade.metrics.pnl)}
                              </div>
                              <div className="text-muted-foreground text-xs tabular-nums">
                                {formatRMultiple(trade.metrics.rMultiple)}
                              </div>
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Open positions</CardTitle>
                <CardDescription>Live exposure right now.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {view.openPositions.length === 0 && (
                  <p className="text-muted-foreground text-sm">No open positions.</p>
                )}
                {view.openPositions.map((trade) => (
                  <Link
                    key={trade.id}
                    href={`/trades/${trade.id}`}
                    className="hover:bg-muted/50 flex items-center justify-between gap-3 rounded-md border p-3 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{trade.symbol}</span>
                        <TradeDirectionBadge direction={trade.direction} />
                      </div>
                      <p className="text-muted-foreground mt-1 text-xs">
                        Entry{" "}
                        {formatCompactCurrency(
                          trade.entryPrice !== null && trade.quantity !== null
                            ? trade.entryPrice * trade.quantity
                            : null,
                        )}{" "}
                        · {trade.quantity ?? "—"} units
                      </p>
                    </div>
                    <ArrowUpRight className="text-muted-foreground size-4" />
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>

          <Separator />
          <p className="text-muted-foreground text-xs">
            AI weekly review (manual trigger only, confirmation required) lands in Step 11.
          </p>
        </>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Skeleton className="h-80 xl:col-span-2" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}
