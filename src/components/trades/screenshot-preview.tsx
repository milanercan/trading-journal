"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { getSignedScreenshotUrls } from "@/lib/storage/screenshots";

interface ScreenshotGalleryProps {
  paths: string[];
  symbol: string;
}

export function ScreenshotGallery({ paths, symbol }: ScreenshotGalleryProps) {
  const [result, setResult] = useState<{
    paths: string[];
    urls: string[] | null;
    error: string | null;
  } | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getSignedScreenshotUrls(paths)
      .then((next) => {
        if (cancelled) return;
        setResult({ paths, urls: next, error: null });
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setResult({
          paths,
          urls: null,
          error: cause instanceof Error ? cause.message : "Could not load screenshots",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [paths]);

  // A result for other paths is stale, so show the loading state instead.
  const current = result?.paths === paths ? result : null;
  const urls = current?.urls ?? null;
  const error = current?.error ?? null;

  const total = paths.length;
  const goPrev = useCallback(() => {
    setOpenIndex((idx) => (idx === null ? null : (idx - 1 + total) % total));
  }, [total]);
  const goNext = useCallback(() => {
    setOpenIndex((idx) => (idx === null ? null : (idx + 1) % total));
  }, [total]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, goPrev, goNext]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Screenshots {total > 0 ? <span className="text-muted-foreground font-normal">· {total}</span> : null}
        </CardTitle>
        <CardDescription>Click any screenshot to open full size.</CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <div className="text-destructive bg-destructive/5 flex h-32 flex-col items-center justify-center gap-2 rounded-lg text-sm">
            <ImageOff className="size-5" />
            {error}
          </div>
        ) : urls === null ? (
          <div className="text-muted-foreground bg-muted/30 flex h-32 items-center justify-center rounded-lg text-sm">
            <Loader2 className="mr-2 size-4 animate-spin" />
            Loading…
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {urls.map((url, index) => (
              <button
                key={paths[index]}
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-label={`Open screenshot ${index + 1} of ${total}`}
                className="border-border group/thumb relative block aspect-video overflow-hidden rounded-md border bg-black/40 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt={`Screenshot ${index + 1} for ${symbol}`}
                    className="h-full w-full object-cover transition-opacity group-hover/thumb:opacity-90"
                  />
                ) : (
                  <div className="text-muted-foreground flex h-full items-center justify-center">
                    <ImageOff className="size-4" />
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={openIndex !== null} onOpenChange={(o) => !o && setOpenIndex(null)}>
        <DialogContent className="max-w-[95vw] p-2 sm:max-w-5xl">
          <DialogTitle className="sr-only">
            Screenshot {openIndex !== null ? openIndex + 1 : ""} for {symbol} trade
          </DialogTitle>
          {openIndex !== null && urls && urls[openIndex] ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={urls[openIndex]}
                alt={`Screenshot ${openIndex + 1} for ${symbol}`}
                className="h-auto max-h-[85vh] w-full rounded-md object-contain"
              />
              {total > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={goPrev}
                    aria-label="Previous screenshot"
                    className="absolute top-1/2 left-3 -translate-y-1/2"
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={goNext}
                    aria-label="Next screenshot"
                    className="absolute top-1/2 right-3 -translate-y-1/2"
                  >
                    <ChevronRight />
                  </Button>
                  <div className="bg-background/80 text-muted-foreground absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-border px-3 py-1 text-xs backdrop-blur">
                    {openIndex + 1} / {total}
                  </div>
                </>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
