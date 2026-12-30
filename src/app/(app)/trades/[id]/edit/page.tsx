"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadError } from "@/components/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { TradeForm } from "@/components/trades/trade-form";
import { useTrade } from "@/hooks/use-trades";

export default function EditTradePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { trade, loading, notFound, error, retry } = useTrade(id);

  return (
    <div className="flex flex-1 flex-col gap-8 p-6 lg:p-8">
      <div>
        <Link href={`/trades/${id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft />
          Back to trade
        </Link>
      </div>

      <PageHeader
        title={trade ? `Edit ${trade.symbol}` : "Edit trade"}
        description="Update setup, execution, emotions, or notes."
      />

      {loading && <FormSkeleton />}

      {error && (
        <LoadError title="Couldn't load this trade" error={error} onRetry={retry} />
      )}

      {notFound && !loading && (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            Trade not found. It may have been deleted.
          </CardContent>
        </Card>
      )}

      {trade && !loading && <TradeForm mode="edit" initialTrade={trade} />}
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
