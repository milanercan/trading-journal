"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";

import { LoadError } from "@/components/load-error";
import { ReviewView } from "@/components/review/review-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useList } from "@/hooks/use-list";
import { useTrades } from "@/hooks/use-trades";
import { listReviews } from "@/lib/ai/review-repo";
import { MAX_REVIEW_TRADES, MIN_REVIEW_TRADES, selectReviewTrades } from "@/lib/ai/select-trades";
import { formatDateTime } from "@/lib/format";
import { REVIEW_PERIOD_LABELS, REVIEW_PERIODS, type Review, type ReviewPeriod } from "@/types/ai";

const PERIOD_OPTIONS = REVIEW_PERIODS.map((value) => ({
  value,
  label: REVIEW_PERIOD_LABELS[value],
}));

const fetchReviews = () => listReviews();

export function ReviewPanel() {
  const { trades, error: tradesError, retry } = useTrades();
  const { items: reviews, error: reviewsError, reload } = useList(fetchReviews);
  const [period, setPeriod] = useState<ReviewPeriod>("30");
  const [confirming, setConfirming] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Only set when a finished review couldn't be saved, so it isn't lost right away.
  const [unsaved, setUnsaved] = useState<Review | null>(null);

  const error = tradesError ?? reviewsError;
  if (error) {
    return (
      <LoadError
        title="Couldn't load your reviews"
        error={error}
        onRetry={() => {
          retry();
          reload();
        }}
      />
    );
  }
  if (!trades || !reviews) return <Skeleton className="h-64 w-full" />;

  const count = selectReviewTrades(trades, period, new Date()).length;
  const enough = count >= MIN_REVIEW_TRADES;
  const shown = unsaved ?? reviews.find((r) => r.id === selectedId) ?? reviews[0] ?? null;

  const generate = async () => {
    setConfirming(false);
    setGenerating(true);
    setFailure(null);
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          period,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setSelectedId(null);
      setUnsaved(
        result.saved
          ? null
          : { ...result.review, id: "unsaved", createdAt: new Date().toISOString() },
      );
      reload();
    } catch (cause) {
      setFailure(
        cause instanceof Error && cause.message ? cause.message : "Couldn't create the review.",
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Select
            items={PERIOD_OPTIONS}
            value={period}
            onValueChange={(next) => next && setPeriod(next)}
            disabled={generating}
          >
            <SelectTrigger aria-label="Period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIOD_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setConfirming(true)} disabled={!enough || generating}>
            {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {generating ? "Reviewing…" : "Review my trades"}
          </Button>
          <p className="text-muted-foreground text-sm" aria-live="polite">
            {generating
              ? "This can take a minute or two. Stay on this page."
              : enough
                ? count === MAX_REVIEW_TRADES
                  ? `Covers your latest ${MAX_REVIEW_TRADES} trades in this period.`
                  : `Covers ${count} trades.`
                : `Needs at least ${MIN_REVIEW_TRADES} closed trades or no-trades in this period. You have ${count}.`}
          </p>
          {failure && (
            <p role="alert" className="text-destructive w-full text-sm">
              {failure}
            </p>
          )}
        </CardContent>
      </Card>

      {unsaved && (
        <p role="alert" className="text-destructive text-sm">
          This review couldn&apos;t be saved. Copy what you need before you leave the page.
        </p>
      )}

      {!unsaved && reviews.length > 1 && shown && (
        <PastReviews reviews={reviews} selected={shown} onSelect={setSelectedId} />
      )}

      {shown ? (
        <ReviewView review={shown} trades={trades} />
      ) : (
        <p className="text-muted-foreground py-8 text-center text-sm">
          No reviews yet. They are saved here, so reading them again is free.
        </p>
      )}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Use Anthropic API credits?</DialogTitle>
            <DialogDescription>
              This sends the details and notes of {count} trades to Anthropic, without screenshots.
              It usually costs a few cents.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button onClick={generate}>Create review</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function PastReviews({
  reviews,
  selected,
  onSelect,
}: {
  reviews: Review[];
  selected: Review;
  onSelect: (id: string) => void;
}) {
  const options = reviews.map((review) => ({
    value: review.id,
    label: `${formatDateTime(review.createdAt)} · ${REVIEW_PERIOD_LABELS[review.period]}`,
  }));
  return (
    <Select items={options} value={selected.id} onValueChange={(next) => next && onSelect(next)}>
      <SelectTrigger aria-label="Saved review" className="self-start">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
