"use client";

import Link from "next/link";
import { useEffect } from "react";

import { OptionalSelect } from "@/components/trades/optional-select";
import { useAccounts } from "@/hooks/use-accounts";

interface AccountFieldProps {
  /** Account id, or "" for none. */
  value: string;
  onChange: (id: string) => void;
  /** Pick the account automatically when there is only one active account. */
  autoSelect: boolean;
}

export function AccountField({ value, onChange, autoSelect }: AccountFieldProps) {
  const { accounts, error } = useAccounts();

  // Runs once, when the accounts arrive. The field is disabled until then, so
  // this can't overwrite a choice.
  useEffect(() => {
    if (!autoSelect || !accounts) return;
    const active = accounts.filter((a) => a.status === "active");
    if (active.length === 1) onChange(active[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts]);

  // Finished accounts are only offered when the trade already belongs to one.
  const options =
    accounts
      ?.filter((a) => a.status === "active" || a.id === value)
      .map((a) => ({ value: a.id, label: a.name })) ?? null;

  return (
    <OptionalSelect
      id="accountId"
      label="Account"
      noneLabel="No account"
      value={value}
      onChange={onChange}
      options={options}
      unavailableText={error ? "Couldn't load accounts" : "Loading…"}
      hint={
        accounts?.length === 0 && (
          <Link href="/accounts" className="hover:text-foreground underline underline-offset-3">
            Add your first account
          </Link>
        )
      }
    />
  );
}
