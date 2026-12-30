import type { PostgrestError } from "@supabase/supabase-js";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AccountFormValues } from "@/lib/validators";
import type { Account } from "@/types/account";

const TABLE = "accounts";
const COLUMNS = "id, name, kind, starting_balance, status, created_at, updated_at";
const UNIQUE_VIOLATION = "23505";

interface AccountRow {
  id: string;
  name: string;
  kind: Account["kind"];
  starting_balance: number | string | null;
  status: Account["status"];
  created_at: string;
  updated_at: string;
}

function rowToAccount(row: AccountRow): Account {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    startingBalance: row.starting_balance === null ? null : Number(row.starting_balance),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formToColumns(input: AccountFormValues) {
  return {
    name: input.name,
    kind: input.kind,
    starting_balance: input.startingBalance,
    status: input.status,
  };
}

function toError(error: PostgrestError): Error {
  if (error.code === UNIQUE_VIOLATION) {
    return new Error("You already have an account with this name.");
  }
  return new Error(error.message);
}

export const accountRepo = {
  async list(): Promise<Account[]> {
    const { data, error } = await getSupabaseBrowserClient()
      .from(TABLE)
      .select(COLUMNS)
      .order("created_at", { ascending: true });
    if (error) throw toError(error);
    return (data as AccountRow[]).map(rowToAccount);
  },

  async create(input: AccountFormValues): Promise<void> {
    const { error } = await getSupabaseBrowserClient()
      .from(TABLE)
      .insert(formToColumns(input));
    if (error) throw toError(error);
  },

  async update(id: string, input: AccountFormValues): Promise<void> {
    const { error } = await getSupabaseBrowserClient()
      .from(TABLE)
      .update(formToColumns(input))
      .eq("id", id);
    if (error) throw toError(error);
  },

  // Trades keep existing: the foreign key sets trades.account_id to null.
  async delete(id: string): Promise<void> {
    const { error } = await getSupabaseBrowserClient().from(TABLE).delete().eq("id", id);
    if (error) throw toError(error);
  },
};
