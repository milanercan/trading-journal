const TRADES_CHANGED = "trades-changed";

/** Tells open pages to reload their trades, e.g. after the quick entry saved one. */
export function notifyTradesChanged() {
  window.dispatchEvent(new Event(TRADES_CHANGED));
}

export function onTradesChanged(listener: () => void): () => void {
  window.addEventListener(TRADES_CHANGED, listener);
  return () => window.removeEventListener(TRADES_CHANGED, listener);
}
