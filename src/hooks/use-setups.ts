"use client";

import { useList } from "@/hooks/use-list";
import { setupRepo } from "@/lib/setups/repo";

export function useSetups() {
  const { items, ...rest } = useList(setupRepo.list);
  return { setups: items, ...rest };
}
