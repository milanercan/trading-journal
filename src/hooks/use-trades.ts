"use client";

import { useCallback, useEffect, useState } from "react";

import { onTradesChanged } from "@/lib/trades/events";
import { tradeRepo } from "@/lib/trades/repo";
import type { Trade } from "@/types/trade";

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

export interface UseTradesResult {
  trades: Trade[] | null;
  loading: boolean;
  error: Error | null;
  retry: () => void;
}

export function useTrades(): UseTradesResult {
  const [trades, setTrades] = useState<Trade[] | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    tradeRepo.list().then(
      (next) => {
        if (!cancelled) setTrades(next);
      },
      (cause: unknown) => {
        if (!cancelled) setError(toError(cause));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  // Keeps the current list on screen while the fresh one loads.
  useEffect(() => onTradesChanged(retry), [retry]);

  return { trades, loading: trades === null && error === null, error, retry };
}

export interface UseTradeResult {
  trade: Trade | null;
  loading: boolean;
  notFound: boolean;
  error: Error | null;
  retry: () => void;
}

interface LoadedTrade {
  id: string;
  trade: Trade | null;
  error: Error | null;
}

export function useTrade(id: string): UseTradeResult {
  const [loaded, setLoaded] = useState<LoadedTrade | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    tradeRepo.getById(id).then(
      (trade) => {
        if (!cancelled) setLoaded({ id, trade, error: null });
      },
      (cause: unknown) => {
        if (!cancelled) setLoaded({ id, trade: null, error: toError(cause) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  const retry = useCallback(() => {
    setLoaded(null);
    setAttempt((n) => n + 1);
  }, []);

  // A result for another id is stale, so treat it as still loading.
  const current = loaded?.id === id ? loaded : null;

  return {
    trade: current?.trade ?? null,
    loading: current === null,
    notFound: current !== null && current.trade === null && current.error === null,
    error: current?.error ?? null,
    retry,
  };
}
