"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { AccountCard } from "@/components/accounts/account-card";
import { AccountDialog } from "@/components/accounts/account-dialog";
import { LoadError } from "@/components/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccounts } from "@/hooks/use-accounts";
import { useTrades } from "@/hooks/use-trades";
import { withMetricsAll } from "@/lib/trades/metrics";
import type { Account } from "@/types/account";

export default function AccountsPage() {
  const accountsState = useAccounts();
  const tradesState = useTrades();
  const [dialog, setDialog] = useState<{ account?: Account } | null>(null);

  const trades = useMemo(
    () => withMetricsAll((tradesState.trades ?? []).filter((t) => !t.isNoTrade)),
    [tradesState.trades],
  );

  // Active accounts first, otherwise in the order they were added.
  const accounts = useMemo(
    () =>
      [...(accountsState.accounts ?? [])].sort(
        (a, b) => Number(b.status === "active") - Number(a.status === "active"),
      ),
    [accountsState.accounts],
  );

  const error = accountsState.error ?? tradesState.error;
  const loading = accountsState.loading || tradesState.loading;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <PageHeader
        title="Accounts"
        description="Your eval, funded and live accounts, and how each one is doing."
        action={
          <Button onClick={() => setDialog({})}>
            <Plus />
            New account
          </Button>
        }
      />

      {error ? (
        <LoadError
          title="Couldn't load your accounts"
          error={error}
          onRetry={() => {
            accountsState.reload();
            tradesState.retry();
          }}
        />
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : accounts.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            No accounts yet. Add one to see your results per account.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              trades={trades.filter((t) => t.accountId === account.id)}
              onEdit={() => setDialog({ account })}
            />
          ))}
        </div>
      )}

      {dialog && (
        <AccountDialog
          account={dialog.account}
          onClose={() => setDialog(null)}
          onSaved={accountsState.reload}
        />
      )}
    </div>
  );
}
