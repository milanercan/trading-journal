"use client";

import { useCallback, useEffect, useState } from "react";

export interface UseListResult<T> {
  items: T[] | null;
  loading: boolean;
  error: Error | null;
  reload: () => void;
}

/** Loads a list once. `fetchList` must be a stable, module-level function. */
export function useList<T>(fetchList: () => Promise<T[]>): UseListResult<T> {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchList().then(
      (next) => {
        if (!cancelled) setItems(next);
      },
      (cause: unknown) => {
        if (!cancelled) setError(cause instanceof Error ? cause : new Error(String(cause)));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [fetchList, attempt]);

  // Keeps the current list on screen while the fresh one loads.
  const reload = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  return { items, loading: items === null && error === null, error, reload };
}
