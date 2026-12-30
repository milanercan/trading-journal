"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Base UI Select can't use "" as an item value.
const NONE = "__none__";

interface OptionalSelectProps {
  id: string;
  label: string;
  noneLabel: string;
  /** Selected id, or "" for none. */
  value: string;
  onChange: (id: string) => void;
  /** Null while the options are not available. */
  options: Array<{ value: string; label: string }> | null;
  /** Shown instead of a value while there are no options. */
  unavailableText: string;
  hint?: React.ReactNode;
}

export function OptionalSelect({
  id,
  label,
  noneLabel,
  value,
  onChange,
  options,
  unavailableText,
  hint,
}: OptionalSelectProps) {
  const items = [{ value: NONE, label: noneLabel }, ...(options ?? [])];

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        items={items}
        value={value || NONE}
        onValueChange={(next) => onChange(next && next !== NONE ? next : "")}
        disabled={!options}
      >
        <SelectTrigger id={id} className="w-full">
          {options ? (
            <SelectValue />
          ) : (
            <span className="text-muted-foreground">{unavailableText}</span>
          )}
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
    </div>
  );
}
