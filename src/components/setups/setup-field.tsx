"use client";

import Link from "next/link";

import { OptionalSelect } from "@/components/trades/optional-select";
import { useSetups } from "@/hooks/use-setups";

interface SetupFieldProps {
  /** Setup id, or "" for none. */
  value: string;
  onChange: (id: string) => void;
}

export function SetupField({ value, onChange }: SetupFieldProps) {
  const { setups, error } = useSetups();

  const options =
    setups?.map((s) => ({
      value: s.id,
      label: s.name === s.code ? s.code : `${s.code} — ${s.name}`,
    })) ?? null;

  return (
    <OptionalSelect
      id="setupId"
      label="Setup"
      noneLabel="No setup"
      value={value}
      onChange={onChange}
      options={options}
      unavailableText={error ? "Couldn't load setups" : "Loading…"}
      hint={
        setups?.length === 0 && (
          <Link href="/setups" className="hover:text-foreground underline underline-offset-3">
            Add your first setup
          </Link>
        )
      }
    />
  );
}
