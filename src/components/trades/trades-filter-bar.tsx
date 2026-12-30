"use client";

import { useState } from "react";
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
import { ALL, DEFAULT_FILTERS, serializeFilters, type TradesFilters } from "@/lib/trades/filters";
import type { Account } from "@/types/account";
import type { Setup } from "@/types/setup";
import { TRADE_EMOTIONS } from "@/types/trade";

interface Option {
  value: string;
  label: string;
}

interface FilterConfig {
  key: Exclude<keyof TradesFilters, "search">;
  label: string;
  allLabel: string;
  options: Option[];
}

interface TradesFilterBarProps {
  filters: TradesFilters;
  onChange: (filters: TradesFilters) => void;
  accounts: Account[];
  setups: Setup[];
  tags: string[];
}

export function TradesFilterBar({
  filters,
  onChange,
  accounts,
  setups,
  tags,
}: TradesFilterBarProps) {
  const allConfigs: FilterConfig[] = [
    {
      key: "account",
      label: "Account",
      allLabel: "All accounts",
      options: accounts.map((a) => ({ value: a.id, label: a.name })),
    },
    {
      key: "setup",
      label: "Setup",
      allLabel: "All setups",
      options: setups.map((s) => ({ value: s.id, label: s.code })),
    },
    {
      key: "direction",
      label: "Direction",
      allLabel: "All directions",
      options: [
        { value: "long", label: "Long" },
        { value: "short", label: "Short" },
      ],
    },
    {
      key: "status",
      label: "Status",
      allLabel: "All statuses",
      options: [
        { value: "open", label: "Open" },
        { value: "closed", label: "Closed" },
        { value: "no-trade", label: "No trade" },
      ],
    },
    {
      key: "outcome",
      label: "Outcome",
      allLabel: "All outcomes",
      options: [
        { value: "win", label: "Win" },
        { value: "loss", label: "Loss" },
        { value: "breakeven", label: "Breakeven" },
      ],
    },
    {
      key: "emotion",
      label: "Emotion",
      allLabel: "All emotions",
      options: TRADE_EMOTIONS.map((emotion) => ({
        value: emotion,
        label: emotion[0].toUpperCase() + emotion.slice(1),
      })),
    },
    {
      key: "tag",
      label: "Tag",
      allLabel: "All tags",
      options: tags.map((tag) => ({ value: tag, label: tag })),
    },
  ];
  // Accounts, setups and tags only show up once there are some.
  const configs = allConfigs.filter((config) => config.options.length > 0);

  const set = (key: keyof TradesFilters, value: string) => onChange({ ...filters, [key]: value });

  const pills: Array<{ key: keyof TradesFilters; label: string; value: string }> = [];
  if (filters.search) {
    pills.push({ key: "search", label: "Search", value: filters.search });
  }
  for (const { key, label, options } of configs) {
    const active = options.find((option) => option.value === filters[key]);
    if (active) pills.push({ key, label, value: active.label });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={filters.search} onChange={(value) => set("search", value)} />

        {configs.map(({ key, label, allLabel, options }) => (
          <FilterSelect
            key={key}
            ariaLabel={label}
            value={filters[key]}
            onChange={(value) => set(key, value)}
            options={[{ value: ALL, label: allLabel }, ...options]}
          />
        ))}

        {serializeFilters(filters) !== "" && (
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

      {pills.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {pills.map((pill) => (
            <Badge key={pill.key} variant="secondary" className="gap-1">
              <span className="text-muted-foreground">{pill.label}:</span> {pill.value}
              <button
                type="button"
                onClick={() => set(pill.key, DEFAULT_FILTERS[pill.key])}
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

function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  // The value comes back through the URL with a short delay. Showing a local
  // draft while typing keeps fast input from losing characters.
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="relative max-w-sm min-w-[200px] flex-1">
      <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
      <Input
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(e.target.value);
        }}
        onBlur={() => setDraft(null)}
        placeholder="Search symbol, notes, lessons…"
        className="pl-8"
      />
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
  options: Option[];
  ariaLabel: string;
}) {
  return (
    <Select
      items={options}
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
