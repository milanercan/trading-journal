"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { accountRepo } from "@/lib/accounts/repo";
import { accountFormSchema } from "@/lib/validators";
import {
  ACCOUNT_KINDS,
  ACCOUNT_KIND_LABELS,
  ACCOUNT_STATUSES,
  ACCOUNT_STATUS_LABELS,
  type Account,
  type AccountKind,
  type AccountStatus,
} from "@/types/account";

interface AccountDialogProps {
  /** The account to edit, or undefined to create one. */
  account?: Account;
  onClose: () => void;
  onSaved: () => void;
}

export function AccountDialog({ account, onClose, onSaved }: AccountDialogProps) {
  const [name, setName] = useState(account?.name ?? "");
  const [kind, setKind] = useState<AccountKind>(account?.kind ?? "eval");
  const [status, setStatus] = useState<AccountStatus>(account?.status ?? "active");
  const [balance, setBalance] = useState(account?.startingBalance?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const run = async (action: () => Promise<void>, message: string) => {
    setError(null);
    setPending(true);
    try {
      await action();
      toast.success(message);
      onSaved();
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong");
      setPending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = accountFormSchema.safeParse({
      name,
      kind,
      status,
      startingBalance: balance,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    void run(
      () =>
        account ? accountRepo.update(account.id, parsed.data) : accountRepo.create(parsed.data),
      account ? `Updated ${parsed.data.name}` : `Added ${parsed.data.name}`,
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {confirmDelete ? `Delete ${account?.name}?` : account ? "Edit account" : "New account"}
          </DialogTitle>
          {confirmDelete && (
            <DialogDescription>
              Your trades stay in the journal, they just won&apos;t belong to an account anymore.
            </DialogDescription>
          )}
        </DialogHeader>

        {confirmDelete && account ? (
          <>
            {error && <ErrorText>{error}</ErrorText>}
            <DialogFooter>
              <Button variant="ghost" onClick={() => setConfirmDelete(false)} disabled={pending}>
                Back
              </Button>
              <Button
                variant="destructive"
                disabled={pending}
                onClick={() =>
                  void run(() => accountRepo.delete(account.id), `Deleted ${account.name}`)
                }
              >
                {pending && <Loader2 className="animate-spin" />}
                Delete account
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="account-name">Name</Label>
              <Input
                id="account-name"
                placeholder="Topstep 50K"
                autoComplete="off"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <OptionSelect
                id="account-kind"
                label="Type"
                value={kind}
                onChange={setKind}
                values={ACCOUNT_KINDS}
                labels={ACCOUNT_KIND_LABELS}
              />
              <OptionSelect
                id="account-status"
                label="Status"
                value={status}
                onChange={setStatus}
                values={ACCOUNT_STATUSES}
                labels={ACCOUNT_STATUS_LABELS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="account-balance">
                Starting balance ($)
                <span className="text-muted-foreground font-normal">optional</span>
              </Label>
              <Input
                id="account-balance"
                type="number"
                step="any"
                inputMode="decimal"
                placeholder="50000"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
              />
            </div>
            {error && <ErrorText>{error}</ErrorText>}
            <DialogFooter>
              {account && (
                <Button
                  type="button"
                  variant="destructive"
                  className="sm:mr-auto"
                  disabled={pending}
                  onClick={() => {
                    setError(null);
                    setConfirmDelete(true);
                  }}
                >
                  <Trash2 />
                  Delete
                </Button>
              )}
              <Button type="submit" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />}
                {account ? "Save" : "Add account"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-destructive text-sm" role="alert">
      {children}
    </p>
  );
}

function OptionSelect<T extends string>({
  id,
  label,
  value,
  onChange,
  values,
  labels,
}: {
  id: string;
  label: string;
  value: T;
  onChange: (value: T) => void;
  values: readonly T[];
  labels: Record<T, string>;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        items={labels}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next as T);
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {values.map((option) => (
            <SelectItem key={option} value={option}>
              {labels[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
