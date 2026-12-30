import { Badge } from "@/components/ui/badge";
import type { Setup } from "@/types/setup";

export function SetupBadge({ setup }: { setup: Setup }) {
  return (
    <Badge variant="outline" title={setup.name}>
      <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: setup.color }} />
      {setup.code}
    </Badge>
  );
}
