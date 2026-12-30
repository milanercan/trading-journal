import { formatCurrency } from "@/lib/format";
import { dayKey, type CalendarDay } from "@/lib/trades/calendar";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });

// Phone cells are about 35px wide, so drop the currency sign and the cents there.
const tinyAmount = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 0,
});

interface MonthGridProps {
  days: CalendarDay[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
}

export function MonthGrid({ days, selectedKey, onSelect }: MonthGridProps) {
  const today = dayKey(new Date());

  return (
    <div className="grid grid-cols-7 gap-1 sm:gap-2">
      {WEEKDAYS.map((weekday) => (
        <div key={weekday} className="text-muted-foreground pb-1 text-center text-xs font-medium">
          {weekday}
        </div>
      ))}
      {days.map((day) => (
        <DayCell
          key={day.key}
          day={day}
          isToday={day.key === today}
          isSelected={day.key === selectedKey}
          onSelect={() => onSelect(day.key)}
        />
      ))}
    </div>
  );
}

interface DayCellProps {
  day: CalendarDay;
  isToday: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

function DayCell({ day, isToday, isSelected, onSelect }: DayCellProps) {
  if (!day.inMonth) return <div aria-hidden className="min-h-16 sm:min-h-24" />;

  const { pnl, tradeCount } = day;
  const countText =
    tradeCount === 0 ? "No trade" : `${tradeCount} trade${tradeCount === 1 ? "" : "s"}`;

  const dayNumber = (
    <span
      className={cn(
        "flex size-5 items-center justify-center rounded-full text-xs tabular-nums",
        isToday ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground",
      )}
    >
      {day.date.getDate()}
    </span>
  );

  const base = "flex min-h-16 flex-col rounded-lg border p-1 text-left sm:min-h-24 sm:p-2";

  if (day.trades.length === 0) {
    return <div className={cn(base, "border-border/50")}>{dayNumber}</div>;
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={`${longDate.format(day.date)}: ${pnl === null ? "" : `${formatCurrency(pnl)}, `}${countText}`}
      className={cn(
        base,
        "focus-visible:ring-ring/50 cursor-pointer transition-colors outline-none focus-visible:ring-3",
        pnl === null || pnl === 0
          ? "bg-muted/40 hover:bg-muted"
          : pnl > 0
            ? "border-success/30 bg-success/10 hover:bg-success/20"
            : "border-destructive/30 bg-destructive/10 hover:bg-destructive/20",
        isSelected && "ring-foreground/60 ring-2",
      )}
    >
      {dayNumber}
      <span className="mt-auto w-full">
        {pnl !== null && (
          <span
            className={cn(
              "block text-[11px] font-semibold tabular-nums sm:truncate sm:text-sm",
              pnl > 0 && "text-success",
              pnl < 0 && "text-destructive",
            )}
          >
            <span className="sm:hidden">{tinyAmount.format(pnl)}</span>
            <span className="hidden sm:inline">{formatCurrency(pnl)}</span>
          </span>
        )}
        <span className="text-muted-foreground hidden text-xs sm:block">{countText}</span>
      </span>
    </button>
  );
}
