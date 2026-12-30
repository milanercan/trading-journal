"use client";

import { useMemo } from "react";

import { TradeCalendar } from "@/components/calendar/trade-calendar";
import { LoadError } from "@/components/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useSetups } from "@/hooks/use-setups";
import { useTrades } from "@/hooks/use-trades";
import { withMetricsAll } from "@/lib/trades/metrics";

export default function CalendarPage() {
  const { trades: raw, loading, error, retry } = useTrades();
  const { setups } = useSetups();
  const trades = useMemo(() => withMetricsAll(raw ?? []), [raw]);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <PageHeader
        title="Calendar"
        description="Your result per day. Click a day to see its trades."
      />

      {error ? (
        <LoadError title="Couldn't load your trades" error={error} onRetry={retry} />
      ) : loading ? (
        <Skeleton className="h-[36rem] w-full" />
      ) : (
        <TradeCalendar trades={trades} setups={setups ?? []} />
      )}
    </div>
  );
}
