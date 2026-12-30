"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { TradesFilterBar } from "@/components/trades/trades-filter-bar";
import { TradesTable } from "@/components/trades/trades-table";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccounts } from "@/hooks/use-accounts";
import { useSetups } from "@/hooks/use-setups";
import { useTrades } from "@/hooks/use-trades";
import {
  ALL,
  applyFilters,
  parseFilters,
  serializeFilters,
  type TradesFilters,
} from "@/lib/trades/filters";
import { withMetricsAll } from "@/lib/trades/metrics";

export function TradesList() {
  const { trades: raw, loading, error, retry } = useTrades();
  const { accounts } = useAccounts();
  const { setups } = useSetups();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const trades = useMemo(() => withMetricsAll(raw ?? []), [raw]);
  const tags = useMemo(() => Array.from(new Set(trades.flatMap((t) => t.tags))).sort(), [trades]);

  const filters = parseFilters(searchParams);
  // Ignore links to an account or setup that was deleted since.
  if (accounts && !accounts.some((a) => a.id === filters.account)) filters.account = ALL;
  if (setups && !setups.some((s) => s.id === filters.setup)) filters.setup = ALL;

  const setFilters = (next: TradesFilters) => {
    const query = serializeFilters(next);
    window.history.replaceState(null, "", query ? `?${query}` : pathname);
  };

  if (error) {
    return <LoadError title="Couldn't load your trades" error={error} onRetry={retry} />;
  }
  if (loading) return <TradesListSkeleton />;

  if (trades.length === 0) {
    return (
      <Card>
        <CardContent className="text-muted-foreground flex flex-col items-center gap-3 py-8 text-center text-sm">
          <p>No trades yet.</p>
          <Link href="/trades/new" className={buttonVariants({ size: "sm" })}>
            <Plus />
            Log your first trade
          </Link>
        </CardContent>
      </Card>
    );
  }

  const filtered = applyFilters(trades, filters);

  return (
    <>
      <TradesFilterBar
        filters={filters}
        onChange={setFilters}
        accounts={accounts ?? []}
        setups={setups ?? []}
        tags={tags}
      />

      <Card className="py-0">
        <CardContent className="px-0">
          {filtered.length === 0 ? (
            <div className="text-muted-foreground py-12 text-center text-sm">
              No trades match your filters.
            </div>
          ) : (
            <TradesTable trades={filtered} setups={setups ?? []} />
          )}
        </CardContent>
      </Card>

      <p className="text-muted-foreground text-xs">
        Showing {filtered.length} of {trades.length} trade{trades.length === 1 ? "" : "s"}.
      </p>
    </>
  );
}

export function TradesListSkeleton() {
  return (
    <Card className="py-0">
      <CardContent className="space-y-2 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}
