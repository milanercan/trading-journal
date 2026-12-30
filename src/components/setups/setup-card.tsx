import { Pencil } from "lucide-react";

import { SetupBadge } from "@/components/setups/setup-badge";
import { pnlTextClass } from "@/components/trades/trade-badges";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent, formatRMultiple } from "@/lib/format";
import type { TradeAggregates } from "@/lib/trades/aggregates";
import { cn } from "@/lib/utils";
import type { Setup } from "@/types/setup";

interface SetupCardProps {
  setup: Setup;
  stats: TradeAggregates;
  onEdit: () => void;
}

export function SetupCard({ setup, stats, onEdit }: SetupCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <SetupBadge setup={setup} />
          {setup.name !== setup.code && setup.name}
        </CardTitle>
        <CardAction>
          <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label={`Edit ${setup.code}`}>
            <Pencil />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-muted-foreground text-xs">P&L</p>
          <p className={cn("text-2xl font-semibold tabular-nums", pnlTextClass(stats.totalPnl))}>
            {formatCurrency(stats.totalPnl)}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-2 text-sm">
          <Stat label="Win rate" value={formatPercent(stats.winRate)} />
          <Stat label="Avg R" value={formatRMultiple(stats.avgRMultiple)} />
          <Stat label="Trades" value={String(stats.totalTrades)} />
        </dl>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}
