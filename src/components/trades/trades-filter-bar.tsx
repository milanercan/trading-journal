"use client";

import { Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TRADE_EMOTIONS, type TradeEmotion } from "@/types/trade";

export type TradesFilters = {
  search: string;
  direction: "all" | "long" | "short";
  status: "all" | "open" | "closed";
  outcome: "all" | "win" | "loss" | "breakeven";
  emotion: "all" | TradeEmotion;
  tag: "all" | string;
};

export const DEFAULT_FILTERS: TradesFilters = {
  search: "",
  direction: "all",
  status: "all",
  outcome: "all",
  emotion: "all",
  tag: "all",
};

interface TradesFilterBarProps {
  filters: TradesFilters;
  onChange: (filters: TradesFilters) => void;
  availableTags: string[];
}

export function TradesFilterBar({
  filters,
  onChange,
  availableTags,
}: TradesFilterBarProps) {
  const update = <K extends keyof TradesFilters>(
    key: K,
    value: TradesFilters[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  const activePills = describeActiveFilters(filters);
  const hasActive = activePills.length > 0;

  const clearKey = (key: keyof TradesFilters) => {
    onChange({ ...filters, [key]: DEFAULT_FILTERS[key] });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 max-w-sm">
          <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
            placeholder="Search symbol or notes…"
            className="pl-8"
          />
        </div>

        <FilterSelect
          ariaLabel="Direction"
          value={filters.direction}
          onChange={(v) => update("direction", v as TradesFilters["direction"])}
          options={[
            { value: "all", label: "All directions" },
            { value: "long", label: "Long" },
            { value: "short", label: "Short" },
          ]}
        />

        <FilterSelect
          ariaLabel="Status"
          value={filters.status}
          onChange={(v) => update("status", v as TradesFilters["status"])}
          options={[
            { value: "all", label: "All statuses" },
            { value: "open", label: "Open" },
            { value: "closed", label: "Closed" },
          ]}
        />

        <FilterSelect
          ariaLabel="Outcome"
          value={filters.outcome}
          onChange={(v) => update("outcome", v as TradesFilters["outcome"])}
          options={[
            { value: "all", label: "All outcomes" },
            { value: "win", label: "Win" },
            { value: "loss", label: "Loss" },
            { value: "breakeven", label: "Breakeven" },
          ]}
        />

        <FilterSelect
          ariaLabel="Emotion"
          value={filters.emotion}
          onChange={(v) => update("emotion", v as TradesFilters["emotion"])}
          options={[
            { value: "all", label: "All emotions" },
            ...TRADE_EMOTIONS.map((emotion) => ({
              value: emotion,
              label: emotion[0].toUpperCase() + emotion.slice(1),
            })),
          ]}
        />

        <FilterSelect
          ariaLabel="Tag"
          value={filters.tag}
          onChange={(v) => update("tag", v)}
          options={[
            { value: "all", label: "All tags" },
            ...availableTags.map((tag) => ({ value: tag, label: tag })),
          ]}
        />

        {hasActive && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="text-muted-foreground"
          >
            Clear all
          </Button>
        )}
      </div>

      {hasActive && (
        <div className="flex flex-wrap items-center gap-1.5">
          {activePills.map((pill) => (
            <Badge key={pill.key} variant="secondary" className="gap-1">
              <span className="text-muted-foreground">{pill.label}:</span> {pill.value}
              <button
                type="button"
                onClick={() => clearKey(pill.key)}
                aria-label={`Clear ${pill.label}`}
                className="text-muted-foreground hover:text-foreground inline-flex"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  ariaLabel: string;
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
    >
      <SelectTrigger className="h-9" aria-label={ariaLabel}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function describeActiveFilters(filters: TradesFilters) {
  const pills: Array<{ key: keyof TradesFilters; label: string; value: string }> = [];
  if (filters.search) pills.push({ key: "search", label: "Search", value: filters.search });
  if (filters.direction !== "all")
    pills.push({ key: "direction", label: "Direction", value: filters.direction });
  if (filters.status !== "all")
    pills.push({ key: "status", label: "Status", value: filters.status });
  if (filters.outcome !== "all")
    pills.push({ key: "outcome", label: "Outcome", value: filters.outcome });
  if (filters.emotion !== "all")
    pills.push({ key: "emotion", label: "Emotion", value: filters.emotion });
  if (filters.tag !== "all") pills.push({ key: "tag", label: "Tag", value: filters.tag });
  return pills;
}

type FilterableTrade = {
  symbol: string;
  notes: string | null;
  direction: "long" | "short";
  status: "open" | "closed";
  emotion: TradeEmotion;
  tags: string[];
  metrics: { outcome: "win" | "loss" | "breakeven" | null };
};

export function applyFilters<T extends FilterableTrade>(
  trades: T[],
  filters: TradesFilters,
): T[] {
  const q = filters.search.trim().toLowerCase();
  return trades.filter((t) => {
    if (q) {
      const matches =
        t.symbol.toLowerCase().includes(q) ||
        (t.notes ?? "").toLowerCase().includes(q);
      if (!matches) return false;
    }
    if (filters.direction !== "all" && t.direction !== filters.direction) return false;
    if (filters.status !== "all" && t.status !== filters.status) return false;
    if (filters.outcome !== "all" && t.metrics.outcome !== filters.outcome) return false;
    if (filters.emotion !== "all" && t.emotion !== filters.emotion) return false;
    if (filters.tag !== "all" && !t.tags.includes(filters.tag)) return false;
    return true;
  });
}
