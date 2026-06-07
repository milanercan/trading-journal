const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const compactCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
});

const relativeFormatter = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });

export function formatCurrency(value: number | null | undefined, fallback = "—"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  const formatted = currencyFormatter.format(Math.abs(value));
  return value < 0 ? `-${formatted}` : formatted;
}

export function formatCompactCurrency(
  value: number | null | undefined,
  fallback = "—",
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  const formatted = compactCurrencyFormatter.format(Math.abs(value));
  return value < 0 ? `-${formatted}` : formatted;
}

export function formatPercent(value: number | null | undefined, fallback = "—"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  return percentFormatter.format(value / 100);
}

export function formatNumber(value: number | null | undefined, fallback = "—"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  return numberFormatter.format(value);
}

export function formatRMultiple(value: number | null | undefined, fallback = "—"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}R`;
}

export function formatPrice(value: number | null | undefined, fallback = "—"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  const decimals = Math.abs(value) < 10 ? 4 : 2;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDateTime(iso: string | null | undefined, fallback = "—"): string {
  if (!iso) return fallback;
  return dateTimeFormatter.format(new Date(iso));
}

export function formatDate(iso: string | null | undefined, fallback = "—"): string {
  if (!iso) return fallback;
  return dateFormatter.format(new Date(iso));
}

const RELATIVE_THRESHOLDS: Array<{
  unit: Intl.RelativeTimeFormatUnit;
  divisor: number;
  maxSeconds: number;
}> = [
  { unit: "minute", divisor: 60, maxSeconds: 3600 },
  { unit: "hour", divisor: 3600, maxSeconds: 86400 },
  { unit: "day", divisor: 86400, maxSeconds: 604800 },
  { unit: "week", divisor: 604800, maxSeconds: 2419200 },
];

export function formatRelativeFromNowOr(
  iso: string | null | undefined,
  fallback = "—",
  now: Date = new Date(),
): string {
  if (!iso) return fallback;
  const target = new Date(iso);
  const diffSeconds = (target.getTime() - now.getTime()) / 1000;
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) return "just now";

  for (const { unit, divisor, maxSeconds } of RELATIVE_THRESHOLDS) {
    if (absSeconds < maxSeconds) {
      return relativeFormatter.format(Math.round(diffSeconds / divisor), unit);
    }
  }

  return dateFormatter.format(target);
}

export function formatHoldingDuration(
  minutes: number | null | undefined,
  fallback = "—",
): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return fallback;
  if (minutes < 60) return `${minutes}m`;
  const hours = minutes / 60;
  if (hours < 24) {
    const wholeHours = Math.floor(hours);
    const remMinutes = minutes - wholeHours * 60;
    return remMinutes > 0 ? `${wholeHours}h ${remMinutes}m` : `${wholeHours}h`;
  }
  const days = hours / 24;
  return `${days.toFixed(1)}d`;
}
