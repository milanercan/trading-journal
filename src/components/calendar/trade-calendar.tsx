"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { MonthGrid } from "@/components/calendar/month-grid";
import { pnlTextClass } from "@/components/trades/trade-badges";
import { TradesTable } from "@/components/trades/trades-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/format";
import { buildMonth } from "@/lib/trades/calendar";
import { cn } from "@/lib/utils";
import type { Setup } from "@/types/setup";
import type { TradeWithMetrics } from "@/types/trade";

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

interface TradeCalendarProps {
  trades: TradeWithMetrics[];
  setups: Setup[];
}

// Depends on the current date, so render it only in the browser (after the
// trades loaded), never in the prerendered page.
export function TradeCalendar({ trades, setups }: TradeCalendarProps) {
  const [month, setMonth] = useState(() => new Date());
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const days = useMemo(() => buildMonth(trades, month), [trades, month]);
  const monthDays = days.filter((d) => d.inMonth);
  const monthPnl = monthDays.reduce((sum, d) => sum + (d.pnl ?? 0), 0);
  const selected = monthDays.find((d) => d.key === selectedKey);

  const showMonth = (next: Date) => {
    setMonth(next);
    setSelectedKey(null);
  };
  const shiftMonth = (by: number) =>
    showMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));

  return (
    <>
      <Card>
        <CardHeader className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight />
          </Button>
          <CardTitle aria-live="polite">{monthName.format(month)}</CardTitle>
          <Button variant="outline" size="sm" onClick={() => showMonth(new Date())}>
            Today
          </Button>
          <p className={cn("ml-auto font-semibold tabular-nums", pnlTextClass(monthPnl))}>
            {formatCurrency(monthPnl)}
          </p>
        </CardHeader>
        <CardContent>
          <MonthGrid
            days={days}
            selectedKey={selectedKey}
            onSelect={(key) => setSelectedKey(key === selectedKey ? null : key)}
          />
        </CardContent>
      </Card>

      {selected && (
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>{formatDate(selected.date.toISOString())}</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <TradesTable trades={selected.trades} setups={setups} />
          </CardContent>
        </Card>
      )}
    </>
  );
}
