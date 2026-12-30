"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { SetupCard } from "@/components/setups/setup-card";
import { SetupDialog } from "@/components/setups/setup-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSetups } from "@/hooks/use-setups";
import { useTrades } from "@/hooks/use-trades";
import { computeAggregates } from "@/lib/trades/aggregates";
import { withMetricsAll } from "@/lib/trades/metrics";
import { SETUP_COLORS, type Setup } from "@/types/setup";

export default function SetupsPage() {
  const { setups, loading: setupsLoading, error: setupsError, reload } = useSetups();
  const { trades, loading: tradesLoading, error: tradesError, retry } = useTrades();
  const [dialog, setDialog] = useState<{ setup?: Setup } | null>(null);

  // Best setup first: that is the question this page answers.
  const ranked = useMemo(() => {
    const real = withMetricsAll((trades ?? []).filter((t) => !t.isNoTrade));
    return (setups ?? [])
      .map((setup) => ({
        setup,
        stats: computeAggregates(real.filter((t) => t.setupId === setup.id)),
      }))
      .sort((a, b) => b.stats.totalPnl - a.stats.totalPnl);
  }, [setups, trades]);

  const error = setupsError ?? tradesError;
  const usedColors = new Set(setups?.map((s) => s.color));
  const nextColor = SETUP_COLORS.find((c) => !usedColors.has(c)) ?? SETUP_COLORS[0];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <PageHeader
        title="Setups"
        description="The setups you trade, best performer first."
        action={
          <Button onClick={() => setDialog({})}>
            <Plus />
            New setup
          </Button>
        }
      />

      {error ? (
        <LoadError
          title="Couldn't load your setups"
          error={error}
          onRetry={() => {
            reload();
            retry();
          }}
        />
      ) : setupsLoading || tradesLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : ranked.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            No setups yet. Add the ones you trade to see which make money.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ranked.map(({ setup, stats }) => (
            <SetupCard
              key={setup.id}
              setup={setup}
              stats={stats}
              onEdit={() => setDialog({ setup })}
            />
          ))}
        </div>
      )}

      {dialog && (
        <SetupDialog
          setup={dialog.setup}
          defaultColor={nextColor}
          onClose={() => setDialog(null)}
          onSaved={reload}
        />
      )}
    </div>
  );
}
