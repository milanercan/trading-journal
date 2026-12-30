"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, DollarSign, Percent, Scale, Target } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { EquityCurve } from "@/components/dashboard/equity-curve";
import { PnlBreakdown } from "@/components/dashboard/pnl-breakdown";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCurrency,
  formatPercent,
  formatRMultiple,
  formatRelativeFromNowOr,
} from "@/lib/format";
import { useAccounts } from "@/hooks/use-accounts";
import { useSetups } from "@/hooks/use-setups";
import { useTrades } from "@/hooks/use-trades";
import { computeAggregates } from "@/lib/trades/aggregates";
import { withMetricsAll } from "@/lib/trades/metrics";

const ALL_ACCOUNTS = "all";

export default function DashboardPage() {
  const { trades: raw, loading, error, retry } = useTrades();
  const { accounts } = useAccounts();
  const { setups } = useSetups();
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
        description="Your performance at a glance."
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
                  : view.stats.avgRMultiple === null
                    ? "Add R to your trades to see this"
                    : undefined
              }
              icon={Target}
              valueClassName={pnlTextClass(view.stats.avgRMultiple)}
            />
            <StatCard
              label="Avg win / loss"
              value={
                view.stats.avgWin !== null && view.stats.avgLoss !== null
                  ? `${(view.stats.avgWin / -view.stats.avgLoss).toFixed(2)}×`
                  : "—"
              }
              hint={`${formatCurrency(view.stats.avgWin)} avg win · ${formatCurrency(view.stats.avgLoss)} avg loss`}
              icon={Scale}
            />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <EquityCurve trades={view.trades} />
            <PnlBreakdown trades={view.trades} setups={setups ?? []} />
          </section>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className={view.openPositions.length > 0 ? "xl:col-span-2" : "xl:col-span-3"}>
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
                              {formatRelativeFromNowOr(trade.exitAt ?? trade.entryAt)}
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

            {view.openPositions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Open positions</CardTitle>
                  <CardDescription>Trades you haven&apos;t closed yet.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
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
                          Opened {formatRelativeFromNowOr(trade.entryAt)}
                          {trade.contracts !== null &&
                            ` · ${trade.contracts} contract${trade.contracts === 1 ? "" : "s"}`}
                        </p>
                      </div>
                      <ArrowUpRight className="text-muted-foreground size-4" />
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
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
