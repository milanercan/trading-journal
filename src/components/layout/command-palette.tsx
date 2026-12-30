"use client";

import { Layers, Plus, Receipt, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { NAV_ITEMS, SECONDARY_ITEMS } from "@/components/layout/nav-items";
import { pnlTextClass } from "@/components/trades/trade-badges";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useSetups } from "@/hooks/use-setups";
import { useTrades } from "@/hooks/use-trades";
import { formatCurrency, formatDate } from "@/lib/format";
import { DEFAULT_FILTERS, matchesSearch, serializeFilters } from "@/lib/trades/filters";
import { withMetricsAll } from "@/lib/trades/metrics";
import { cn } from "@/lib/utils";

const MAX_TRADES = 6;

interface Command {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  detail?: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Left out where a trade form is already open. */
  onNewTrade?: () => void;
}

export function CommandPalette({ open, onOpenChange, onNewTrade }: CommandPaletteProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-24 translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        {/* Mounted only while open, so trades load when they are needed. */}
        <PaletteBody onClose={() => onOpenChange(false)} onNewTrade={onNewTrade} />
      </DialogContent>
    </Dialog>
  );
}

function PaletteBody({ onClose, onNewTrade }: { onClose: () => void; onNewTrade?: () => void }) {
  const router = useRouter();
  const { trades, error } = useTrades();
  const { setups } = useSetups();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const q = query.trim().toLowerCase();
  const go = (href: string) => () => router.push(href);

  const commands: Command[] = [
    ...(onNewTrade ? [{ id: "new-trade", label: "New trade", icon: Plus, run: onNewTrade }] : []),
    ...[...NAV_ITEMS, ...SECONDARY_ITEMS].map((item) => ({
      id: item.href,
      label: item.title,
      icon: item.icon,
      run: go(item.href),
    })),
  ].filter((command) => command.label.toLowerCase().includes(q));

  if (q) {
    for (const setup of setups ?? []) {
      if (!`${setup.code} ${setup.name}`.toLowerCase().includes(q)) continue;
      commands.push({
        id: `setup-${setup.id}`,
        label: `Trades with ${setup.code}`,
        icon: Layers,
        run: go(`/trades?${serializeFilters({ ...DEFAULT_FILTERS, setup: setup.id })}`),
      });
    }

    const found = (trades ?? [])
      .filter((trade) => matchesSearch(trade, q))
      .sort((a, b) => Date.parse(b.entryAt) - Date.parse(a.entryAt));
    for (const trade of withMetricsAll(found.slice(0, MAX_TRADES))) {
      commands.push({
        id: trade.id,
        label: trade.symbol,
        icon: Receipt,
        detail: (
          <>
            <span>{formatDate(trade.entryAt)}</span>
            <span className={cn("w-24 text-right", pnlTextClass(trade.metrics.pnl))}>
              {trade.isNoTrade
                ? "No trade"
                : trade.status === "open"
                  ? "Open"
                  : formatCurrency(trade.metrics.pnl)}
            </span>
          </>
        ),
        run: go(`/trades/${trade.id}`),
      });
    }
    if (found.length > MAX_TRADES) {
      commands.push({
        id: "all-results",
        label: `Show all ${found.length} trades`,
        icon: Search,
        run: go(`/trades?${serializeFilters({ ...DEFAULT_FILTERS, search: query.trim() })}`),
      });
    }
  }

  // Results can shrink while trades load, so keep the highlight inside the list.
  const activeIndex = Math.min(active, commands.length - 1);

  const run = (command: Command) => {
    onClose();
    command.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (commands.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = (activeIndex + step + commands.length) % commands.length;
      setActive(next);
      document.getElementById(`command-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      run(commands[activeIndex]);
    }
  };

  const status = error
    ? "Couldn't load your trades."
    : trades === null
      ? "Loading trades…"
      : commands.length === 0
        ? "Nothing found."
        : null;

  return (
    <>
      <div className="flex items-center gap-2 border-b px-3">
        <Search className="text-muted-foreground size-4 shrink-0" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded
          aria-controls="command-list"
          aria-activedescendant={commands.length > 0 ? `command-${activeIndex}` : undefined}
          aria-label="Search"
          placeholder="Search trades, notes, setups or pages…"
          autoComplete="off"
          className="placeholder:text-muted-foreground h-12 flex-1 bg-transparent text-base outline-none sm:text-sm"
        />
      </div>

      <div
        id="command-list"
        role="listbox"
        aria-label="Results"
        className="max-h-80 overflow-y-auto p-1"
      >
        {commands.map((command, index) => {
          const Icon = command.icon;
          return (
            <div
              key={command.id}
              id={`command-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseMove={() => setActive(index)}
              onClick={() => run(command)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm",
                index === activeIndex && "bg-muted",
              )}
            >
              <Icon className="text-muted-foreground size-4 shrink-0" />
              <span className="flex-1 truncate">{command.label}</span>
              {command.detail && (
                <span className="text-muted-foreground flex gap-2 text-xs tabular-nums">
                  {command.detail}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {q && status && <p className="text-muted-foreground px-3 pb-3 text-sm">{status}</p>}
    </>
  );
}
