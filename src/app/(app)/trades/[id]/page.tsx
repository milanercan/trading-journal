"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Sparkles } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { SetupBadge } from "@/components/setups/setup-badge";
import {
  NoTradeBadge,
  TradeDirectionBadge,
  TradeOutcomeBadge,
  TradeStatusBadge,
  pnlTextClass,
} from "@/components/trades/trade-badges";
import { DeleteTradeDialog } from "@/components/trades/delete-trade-dialog";
import { ScreenshotGallery } from "@/components/trades/screenshot-preview";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { EXECUTION_QUALITY_LABELS } from "@/types/trade";
import {
  formatCurrency,
  formatDateTime,
  formatHoldingDuration,
  formatPercent,
  formatRMultiple,
} from "@/lib/format";
import { useAccounts } from "@/hooks/use-accounts";
import { useSetups } from "@/hooks/use-setups";
import { useTrade } from "@/hooks/use-trades";
import { withMetrics } from "@/lib/trades/metrics";

export default function TradeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { trade: raw, loading, notFound, error, retry } = useTrade(id);

  return (
    <div className="flex flex-1 flex-col gap-8 p-6 lg:p-8">
      <div>
        <Link href="/trades" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft />
          All trades
        </Link>
      </div>

      {loading && <DetailSkeleton />}

      {error && <LoadError title="Couldn't load this trade" error={error} onRetry={retry} />}

      {notFound && !loading && (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            Trade not found. It may have been deleted.
          </CardContent>
        </Card>
      )}

      {raw && !loading && <TradeDetail trade={raw} />}
    </div>
  );
}

function TradeDetail({ trade: raw }: { trade: Parameters<typeof withMetrics>[0] }) {
  const trade = withMetrics(raw);
  const { metrics } = trade;
  const { accounts } = useAccounts();
  const account = accounts?.find((a) => a.id === trade.accountId);
  const { setups } = useSetups();
  const setup = setups?.find((s) => s.id === trade.setupId);

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span>{trade.symbol}</span>
            {setup && <SetupBadge setup={setup} />}
            {trade.isNoTrade ? (
              <NoTradeBadge />
            ) : (
              <>
                <TradeDirectionBadge direction={trade.direction} />
                <TradeStatusBadge status={trade.status} />
                <TradeOutcomeBadge outcome={metrics.outcome} />
              </>
            )}
          </span>
        }
        description={
          trade.isNoTrade
            ? `Observed ${formatDateTime(trade.entryAt)}`
            : `${trade.assetClass.toUpperCase()}${trade.contracts !== null ? ` · ${trade.contracts} contract${trade.contracts === 1 ? "" : "s"}` : ""} · entered ${formatDateTime(trade.entryAt)}`
        }
        action={
          <div className="flex flex-wrap gap-2">
            <DeleteTradeDialog tradeId={trade.id} symbol={trade.symbol} />
            <Link
              href={`/trades/${trade.id}/edit`}
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              <Pencil />
              Edit
            </Link>
            {!trade.isNoTrade && (
              <Button size="sm" disabled>
                <Sparkles />
                Analyze with AI
              </Button>
            )}
          </div>
        }
      />

      {trade.isNoTrade ? (
        <Card>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <Field label="Setup" value={setup?.name ?? "—"} />
            <Field label="Session" value={trade.session ?? "—"} />
            <Field label="News" value={trade.newsEvent ?? "—"} />
          </CardContent>
        </Card>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DetailStat label="P&L" value={formatCurrency(metrics.pnl)} accent={metrics.pnl} />
            <DetailStat
              label="P&L %"
              value={metrics.pnlPercent !== null ? formatPercent(metrics.pnlPercent) : "—"}
              accent={metrics.pnlPercent}
            />
            <DetailStat
              label="R-multiple"
              value={formatRMultiple(metrics.rMultiple)}
              accent={metrics.rMultiple}
            />
            <DetailStat label="Hold time" value={formatHoldingDuration(metrics.holdingMinutes)} />
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Trade context</CardTitle>
                <CardDescription>Result, contracts, and how the trade was framed.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <Field label="Account" value={account?.name ?? "—"} />
                <Field label="Setup" value={setup?.name ?? "—"} />
                <Field label="Result (P&L)" value={formatCurrency(metrics.pnl)} />
                <Field
                  label="Contracts"
                  value={trade.contracts === null ? "—" : String(trade.contracts)}
                />
                <Field label="R-multiple" value={formatRMultiple(metrics.rMultiple)} />
                <Field label="Rating" value={trade.rating ?? "—"} />
                <Field label="Session" value={trade.session ?? "—"} />
                <Field label="Bias" value={trade.bias ?? "—"} />
                <Field label="News" value={trade.newsEvent ?? "—"} />
                <Field label="Entered" value={formatDateTime(trade.entryAt)} />
                <Field
                  label="Exited"
                  value={trade.status === "open" ? "—" : formatDateTime(trade.exitAt)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Process</CardTitle>
                <CardDescription>How you felt and how you executed.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                    Emotion
                  </p>
                  <p className="mt-1 text-base font-medium capitalize">{trade.emotion}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                    Execution quality
                  </p>
                  <p className="mt-1 text-base font-medium">
                    {trade.executionQuality} / 5 ·{" "}
                    <span className="text-muted-foreground">
                      {EXECUTION_QUALITY_LABELS[trade.executionQuality]}
                    </span>
                  </p>
                </div>
                <Separator />
                <div>
                  <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                    Tags
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {trade.tags.length === 0 && (
                      <span className="text-muted-foreground text-sm">No tags</span>
                    )}
                    {trade.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {trade.screenshotPaths.length > 0 ? (
        <ScreenshotGallery paths={trade.screenshotPaths} symbol={trade.symbol} />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
            <CardDescription>What happened — the technical narrative.</CardDescription>
          </CardHeader>
          <CardContent>
            {trade.notes ? (
              <p className="text-sm whitespace-pre-wrap">{trade.notes}</p>
            ) : (
              <p className="text-muted-foreground text-sm">No notes for this trade.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lessons</CardTitle>
            <CardDescription>What to do better next time.</CardDescription>
          </CardHeader>
          <CardContent>
            {trade.lessons ? (
              <p className="text-sm whitespace-pre-wrap">{trade.lessons}</p>
            ) : (
              <p className="text-muted-foreground text-sm">No lessons recorded.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {!trade.isNoTrade && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4" />
              AI analysis
            </CardTitle>
            <CardDescription>
              Manual trigger only. Clicking &ldquo;Analyze with AI&rdquo; will spend Anthropic
              credits — confirmation required. Wired up in Step 11.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </>
  );
}

function DetailStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: number | null;
}) {
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardDescription className="text-xs font-medium tracking-wide uppercase">
          {label}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className={`text-2xl font-semibold tabular-nums ${pnlTextClass(accent)}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
      <p className="mt-1 text-sm tabular-nums">{value}</p>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
