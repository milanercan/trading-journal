import { ArrowDown, ArrowUp, Circle, CircleCheck, Eye } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TradeDirection, TradeOutcome, TradeStatus } from "@/types/trade";

export function TradeDirectionBadge({
  direction,
  className,
}: {
  direction: TradeDirection;
  className?: string;
}) {
  const isLong = direction === "long";
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 font-medium",
        isLong
          ? "border-success/30 text-success"
          : "border-destructive/30 text-destructive",
        className,
      )}
    >
      {isLong ? <ArrowUp /> : <ArrowDown />}
      {isLong ? "Long" : "Short"}
    </Badge>
  );
}

export function TradeStatusBadge({
  status,
  className,
}: {
  status: TradeStatus;
  className?: string;
}) {
  const isOpen = status === "open";
  return (
    <Badge variant={isOpen ? "default" : "secondary"} className={cn("gap-1", className)}>
      {isOpen ? <Circle /> : <CircleCheck />}
      {isOpen ? "Open" : "Closed"}
    </Badge>
  );
}

export function NoTradeBadge() {
  return (
    <Badge variant="outline" className="text-muted-foreground gap-1">
      <Eye />
      No trade
    </Badge>
  );
}

export function TradeOutcomeBadge({
  outcome,
  className,
}: {
  outcome: TradeOutcome | null;
  className?: string;
}) {
  if (outcome === null) {
    return (
      <Badge variant="outline" className={cn("text-muted-foreground", className)}>
        Pending
      </Badge>
    );
  }

  if (outcome === "win") {
    return (
      <Badge
        variant="outline"
        className={cn("border-success/30 bg-success/10 text-success", className)}
      >
        Win
      </Badge>
    );
  }

  if (outcome === "loss") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "border-destructive/30 bg-destructive/10 text-destructive",
          className,
        )}
      >
        Loss
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className={cn("text-muted-foreground", className)}>
      Breakeven
    </Badge>
  );
}

export function pnlTextClass(value: number | null | undefined): string {
  if (value === null || value === undefined || value === 0) return "text-muted-foreground";
  return value > 0 ? "text-success" : "text-destructive";
}
