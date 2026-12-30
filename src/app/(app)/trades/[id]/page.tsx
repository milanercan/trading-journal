"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";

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
import { capitalize } from "@/components/trades/trade-form-values";
import { ScreenshotGallery } from "@/components/trades/screenshot-preview";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EXECUTION_QUALITY_LABELS } from "@/types/trade";
import {
  formatCurrency,
  formatDateTime,
  formatHoldingDuration,
  formatRMultiple,
} from "@/lib/format";
import { useAccounts } from "@/hooks/use-accounts";
import { useSetups } from "@/hooks/use-setups";
import { useTrade } from "@/hooks/use-trades";
import { withMetrics } from "@/lib/trades/metrics";
import { cn } from "@/lib/utils";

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

  // Only what was filled in. No-trades store a default emotion and score the user never chose.
  const details = [
    ["Account", account?.name],
    ["Setup", setup?.name],
    ["Rating", trade.rating],
    ["Session", trade.session],
    ["Bias", trade.bias && capitalize(trade.bias)],
    ["News", trade.newsEvent],
    ["Emotion", !trade.isNoTrade && capitalize(trade.emotion)],
    [
      "Execution",
      !trade.isNoTrade &&
        `${trade.executionQuality}/5 · ${EXECUTION_QUALITY_LABELS[trade.executionQuality]}`,
    ],
    ["Exited", trade.status === "closed" && trade.exitAt && formatDateTime(trade.exitAt)],
  ].filter((row): row is [string, string] => Boolean(row[1]));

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
            : `Entered ${formatDateTime(trade.entryAt)}`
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
          </div>
        }
      />

      {!trade.isNoTrade && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DetailStat label="P&L" value={formatCurrency(metrics.pnl)} accent={metrics.pnl} />
          {metrics.rMultiple !== null && (
            <DetailStat
              label="R-multiple"
              value={formatRMultiple(metrics.rMultiple)}
              accent={metrics.rMultiple}
            />
          )}
          {trade.contracts !== null && (
            <DetailStat label="Contracts" value={String(trade.contracts)} />
          )}
          {trade.status === "closed" && metrics.holdingMinutes !== null && (
            <DetailStat label="Hold time" value={formatHoldingDuration(metrics.holdingMinutes)} />
          )}
        </section>
      )}

      {trade.screenshotPaths.length > 0 && (
        <ScreenshotGallery paths={trade.screenshotPaths} symbol={trade.symbol} />
      )}

      {(trade.notes || trade.lessons) && (
        <div className={cn("grid gap-6", trade.notes && trade.lessons && "lg:grid-cols-2")}>
          {trade.notes && <TextCard title="Notes" text={trade.notes} />}
          {trade.lessons && <TextCard title="Lessons" text={trade.lessons} />}
        </div>
      )}

      {(details.length > 0 || trade.tags.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
              {details.map(([label, value]) => (
                <Field key={label} label={label} value={value} />
              ))}
            </div>
            {trade.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {trade.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!trade.notes && !trade.lessons && trade.screenshotPaths.length === 0 && (
        <p className="text-muted-foreground text-sm">
          No notes, lessons or screenshots yet.{" "}
          <Link
            href={`/trades/${trade.id}/edit`}
            className="hover:text-foreground underline underline-offset-3"
          >
            Add them
          </Link>
        </p>
      )}
    </>
  );
}

function TextCard({ title, text }: { title: string; text: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm whitespace-pre-wrap">{text}</p>
      </CardContent>
    </Card>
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
