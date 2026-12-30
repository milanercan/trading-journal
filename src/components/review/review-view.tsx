import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDateTime } from "@/lib/format";
import { REVIEW_PERIOD_LABELS, type Review, type ReviewFinding } from "@/types/ai";
import type { Trade } from "@/types/trade";

export function ReviewView({ review, trades }: { review: Review; trades: Trade[] }) {
  const { summary, strengths, mistakes, nextSteps } = review.content;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>
            {REVIEW_PERIOD_LABELS[review.period]} · {review.tradeCount} trades ·{" "}
            {formatDateTime(review.createdAt)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-base">{summary}</p>
        </CardContent>
      </Card>

      {nextSteps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Next steps</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-4 text-sm">
              {nextSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Findings title="What costs you money" findings={mistakes} trades={trades} />
        <Findings title="What works" findings={strengths} trades={trades} />
      </div>

      <p className="text-muted-foreground text-xs">
        Written by AI ({review.model}). It can be wrong, so check it against your trades.
      </p>
    </>
  );
}

function Findings({
  title,
  findings,
  trades,
}: {
  title: string;
  findings: ReviewFinding[];
  trades: Trade[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {findings.length === 0 && (
          <p className="text-muted-foreground text-sm">No clear pattern in these trades.</p>
        )}
        {findings.map((finding) => (
          <div key={finding.title} className="space-y-2">
            <h3 className="text-sm font-medium">{finding.title}</h3>
            <p className="text-muted-foreground text-sm">{finding.detail}</p>
            <div className="flex flex-wrap gap-1.5">
              {finding.tradeIds.map((id) => {
                // Trades deleted since the review have nothing to link to.
                const trade = trades.find((t) => t.id === id);
                return (
                  trade && (
                    <Badge key={id} variant="secondary" render={<Link href={`/trades/${id}`} />}>
                      {trade.symbol} · {formatDate(trade.entryAt)}
                    </Badge>
                  )
                );
              })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
