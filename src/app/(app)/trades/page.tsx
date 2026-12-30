import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { TradesList, TradesListSkeleton } from "@/components/trades/trades-list";
import { buttonVariants } from "@/components/ui/button";

export default function TradesPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <PageHeader
        title="Trades"
        description="Every trade you've logged. Filter, sort, and click in for the full breakdown."
        action={
          <Link href="/trades/new" className={buttonVariants()}>
            <Plus />
            New trade
          </Link>
        }
      />
      {/* The list reads its filters from the URL, which prerendering doesn't know. */}
      <Suspense fallback={<TradesListSkeleton />}>
        <TradesList />
      </Suspense>
    </div>
  );
}
