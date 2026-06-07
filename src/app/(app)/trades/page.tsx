"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { TradesTable } from "@/components/trades/trades-table";
import {
  TradesFilterBar,
  applyFilters,
  DEFAULT_FILTERS,
  type TradesFilters,
} from "@/components/trades/trades-filter-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTrades } from "@/hooks/use-trades";
import { withMetricsAll } from "@/lib/trades/metrics";

export default function TradesPage() {
  const { trades: raw, loading } = useTrades();
  const [filters, setFilters] = useState<TradesFilters>(DEFAULT_FILTERS);

  const allTrades = useMemo(() => {
    if (!raw) return [];
    return withMetricsAll(raw);
  }, [raw]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    for (const trade of allTrades) {
      for (const tag of trade.tags) set.add(tag);
    }
    return Array.from(set).sort();
  }, [allTrades]);

  const filtered = useMemo(
    () => applyFilters(allTrades, filters),
    [allTrades, filters],
  );

  const totalCount = allTrades.length;
  const filteredCount = filtered.length;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <PageHeader
        title="Trades"
        description="Every trade you've logged. Filter, sort, and click in for the full breakdown."
        action={
          <Button render={<Link href="/trades/new" />}>
            <Plus />
            New trade
          </Button>
        }
      />

      {!loading && totalCount > 0 && (
        <TradesFilterBar
          filters={filters}
          onChange={setFilters}
          availableTags={availableTags}
        />
      )}

      <Card className="py-0">
        <CardContent className="px-0">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : totalCount === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center gap-3 py-12 text-center text-sm">
              <p>No trades yet.</p>
              <Button size="sm" render={<Link href="/trades/new" />}>
                <Plus />
                Log your first trade
              </Button>
            </div>
          ) : filteredCount === 0 ? (
            <div className="text-muted-foreground py-12 text-center text-sm">
              No trades match your filters.
            </div>
          ) : (
            <TradesTable trades={filtered} />
          )}
        </CardContent>
      </Card>

      {!loading && totalCount > 0 && (
        <p className="text-muted-foreground text-xs">
          Showing {filteredCount} of {totalCount} trade{totalCount === 1 ? "" : "s"}.
        </p>
      )}
    </div>
  );
}
