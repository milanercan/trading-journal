import type { PostgrestError } from "@supabase/supabase-js";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SetupFormValues } from "@/lib/validators";
import type { Setup } from "@/types/setup";

const TABLE = "setups";
const COLUMNS = "id, code, name, color, created_at, updated_at";
const UNIQUE_VIOLATION = "23505";

interface SetupRow {
  id: string;
  code: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

function rowToSetup(row: SetupRow): Setup {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formToColumns(input: SetupFormValues) {
  // The name is optional in the form but required in the database.
  return { code: input.code, name: input.name || input.code, color: input.color };
}

function toError(error: PostgrestError): Error {
  if (error.code === UNIQUE_VIOLATION) {
    return new Error("You already have a setup with this code.");
  }
  return new Error(error.message);
}

export const setupRepo = {
  async list(): Promise<Setup[]> {
    const { data, error } = await getSupabaseBrowserClient()
      .from(TABLE)
      .select(COLUMNS)
      .order("code", { ascending: true });
    if (error) throw toError(error);
    return (data as SetupRow[]).map(rowToSetup);
  },

  async create(input: SetupFormValues): Promise<void> {
    const { error } = await getSupabaseBrowserClient()
      .from(TABLE)
      .insert(formToColumns(input));
    if (error) throw toError(error);
  },

  async update(id: string, input: SetupFormValues): Promise<void> {
    const { error } = await getSupabaseBrowserClient()
      .from(TABLE)
      .update(formToColumns(input))
      .eq("id", id);
    if (error) throw toError(error);
  },

  // Trades keep existing: the foreign key sets trades.setup_id to null.
  async delete(id: string): Promise<void> {
    const { error } = await getSupabaseBrowserClient().from(TABLE).delete().eq("id", id);
    if (error) throw toError(error);
  },
};
