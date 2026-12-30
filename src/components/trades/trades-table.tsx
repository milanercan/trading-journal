"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from "lucide-react";

import { SetupBadge } from "@/components/setups/setup-badge";
import {
  NoTradeBadge,
  TradeDirectionBadge,
  TradeOutcomeBadge,
  TradeStatusBadge,
  pnlTextClass,
} from "@/components/trades/trade-badges";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, formatRMultiple } from "@/lib/format";
import type { Setup } from "@/types/setup";
import type { TradeWithMetrics } from "@/types/trade";

type SortField = "symbol" | "direction" | "status" | "outcome" | "pnl" | "rMultiple" | "entryAt";

type SortDirection = "asc" | "desc";

interface SortState {
  field: SortField;
  direction: SortDirection;
}

const DEFAULT_SORT: SortState = { field: "entryAt", direction: "desc" };

const OUTCOME_RANK: Record<string, number> = {
  win: 1,
  breakeven: 0,
  loss: -1,
};

interface TradesTableProps {
  trades: TradeWithMetrics[];
  setups: Setup[];
}

export function TradesTable({ trades, setups }: TradesTableProps) {
  const setupById = new Map(setups.map((s) => [s.id, s]));
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);

  const sorted = [...trades].sort((a, b) => compareTrades(a, b, sort));

  const toggleSort = (field: SortField) => {
    setSort((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { field, direction: defaultDirectionFor(field) },
    );
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHeader field="symbol" sort={sort} onSort={toggleSort} className="pl-4">
            Symbol
          </SortableHeader>
          <SortableHeader field="direction" sort={sort} onSort={toggleSort}>
            Direction
          </SortableHeader>
          <SortableHeader field="status" sort={sort} onSort={toggleSort}>
            Status
          </SortableHeader>
          <SortableHeader field="outcome" sort={sort} onSort={toggleSort}>
            Outcome
          </SortableHeader>
          <SortableHeader field="pnl" sort={sort} onSort={toggleSort} className="text-right">
            P&L
          </SortableHeader>
          <SortableHeader field="rMultiple" sort={sort} onSort={toggleSort} className="text-right">
            R
          </SortableHeader>
          <SortableHeader field="entryAt" sort={sort} onSort={toggleSort}>
            Entry
          </SortableHeader>
          <TableHead>Emotion</TableHead>
          <TableHead className="w-8" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((trade) => {
          const setup = trade.setupId ? setupById.get(trade.setupId) : undefined;
          return (
            <TableRow key={trade.id} className="cursor-pointer">
              <TableCell className="pl-4 font-medium">
                <Link href={`/trades/${trade.id}`} className="flex items-center gap-2">
                  {trade.symbol}
                  {setup && <SetupBadge setup={setup} />}
                </Link>
              </TableCell>
              <TableCell>
                {trade.isNoTrade ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <TradeDirectionBadge direction={trade.direction} />
                )}
              </TableCell>
              <TableCell>
                {trade.isNoTrade ? <NoTradeBadge /> : <TradeStatusBadge status={trade.status} />}
              </TableCell>
              <TableCell>
                {trade.isNoTrade ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <TradeOutcomeBadge outcome={trade.metrics.outcome} />
                )}
              </TableCell>
              <TableCell
                className={`text-right font-medium tabular-nums ${pnlTextClass(trade.metrics.pnl)}`}
              >
                {formatCurrency(trade.metrics.pnl)}
              </TableCell>
              <TableCell
                className={`text-right tabular-nums ${pnlTextClass(trade.metrics.rMultiple)}`}
              >
                {formatRMultiple(trade.metrics.rMultiple)}
              </TableCell>
              <TableCell className="text-muted-foreground">{formatDate(trade.entryAt)}</TableCell>
              <TableCell>
                {trade.isNoTrade ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <Badge variant="outline" className="capitalize">
                    {trade.emotion}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="pr-4 text-right">
                <Link
                  href={`/trades/${trade.id}`}
                  className="text-muted-foreground hover:text-foreground inline-flex"
                  aria-label={`Open ${trade.symbol} trade`}
                >
                  <ChevronRight className="size-4" />
                </Link>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function SortableHeader({
  field,
  sort,
  onSort,
  className,
  children,
}: {
  field: SortField;
  sort: SortState;
  onSort: (field: SortField) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const isActive = sort.field === field;
  const Icon = isActive ? (sort.direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;

  const isRight = className?.includes("text-right");

  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className={cn(
          "hover:text-foreground inline-flex items-center gap-1 font-medium transition-colors",
          isActive ? "text-foreground" : "text-muted-foreground",
          isRight && "ml-auto",
        )}
      >
        {children}
        <Icon className="size-3" />
      </button>
    </TableHead>
  );
}

function defaultDirectionFor(field: SortField): SortDirection {
  if (field === "pnl" || field === "rMultiple" || field === "entryAt") return "desc";
  return "asc";
}

function compareTrades(a: TradeWithMetrics, b: TradeWithMetrics, sort: SortState): number {
  const sign = sort.direction === "asc" ? 1 : -1;
  const { field } = sort;

  if (field === "symbol") return sign * a.symbol.localeCompare(b.symbol);
  if (field === "direction") return sign * a.direction.localeCompare(b.direction);
  if (field === "status") return sign * statusKey(a).localeCompare(statusKey(b));
  if (field === "entryAt") return sign * (Date.parse(a.entryAt) - Date.parse(b.entryAt));

  if (field === "pnl") {
    return sign * (nullsLast(a.metrics.pnl) - nullsLast(b.metrics.pnl));
  }
  if (field === "rMultiple") {
    return sign * (nullsLast(a.metrics.rMultiple) - nullsLast(b.metrics.rMultiple));
  }
  if (field === "outcome") {
    const av = a.metrics.outcome ? OUTCOME_RANK[a.metrics.outcome] : -2;
    const bv = b.metrics.outcome ? OUTCOME_RANK[b.metrics.outcome] : -2;
    return sign * (av - bv);
  }
  return 0;
}

function statusKey(trade: TradeWithMetrics): string {
  return trade.isNoTrade ? "no-trade" : trade.status;
}

function nullsLast(value: number | null): number {
  return value === null ? Number.NEGATIVE_INFINITY : value;
}
