"use client";

import { useList } from "@/hooks/use-list";
import { accountRepo } from "@/lib/accounts/repo";

export function useAccounts() {
  const { items, ...rest } = useList(accountRepo.list);
  return { accounts: items, ...rest };
}
