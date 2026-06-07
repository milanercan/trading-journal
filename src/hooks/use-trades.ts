"use client";

import { useCallback, useEffect, useState } from "react";

import { tradeRepo } from "@/lib/trades/repo";
import type { Trade } from "@/types/trade";

export interface UseTradesResult {
  trades: Trade[] | null;
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export function useTrades(): UseTradesResult {
  const [trades, setTrades] = useState<Trade[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await tradeRepo.list();
      setTrades(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { trades, loading, error, refresh };
}

export interface UseTradeResult {
  trade: Trade | null;
  loading: boolean;
  notFound: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export function useTrade(id: string | undefined): UseTradeResult {
  const [trade, setTrade] = useState<Trade | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const next = await tradeRepo.getById(id);
      if (!next) {
        setNotFound(true);
        setTrade(null);
      } else {
        setTrade(next);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { trade, loading, notFound, error, refresh };
}
