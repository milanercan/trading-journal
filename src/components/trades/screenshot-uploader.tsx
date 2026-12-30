"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  SCREENSHOT_ACCEPT_ATTR,
  getSignedScreenshotUrls,
  validateScreenshot,
} from "@/lib/storage/screenshots";
import { SCREENSHOTS_PER_TRADE_MAX } from "@/types/trade";

interface ScreenshotUploaderProps {
  existingPaths: string[];
  added: File[];
  removed: string[];
  onChange: (next: { added: File[]; removed: string[] }) => void;
  disabled?: boolean;
}

export function ScreenshotUploader({
  existingPaths,
  added,
  removed,
  onChange,
  disabled,
}: ScreenshotUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  const visibleExisting = existingPaths.filter((p) => !removed.includes(p));

  useEffect(() => {
    const pathsToFetch = visibleExisting.filter((p) => !(p in signedUrls));
    if (pathsToFetch.length === 0) return;
    let cancelled = false;
    getSignedScreenshotUrls(pathsToFetch)
      .then((urls) => {
        if (cancelled) return;
        setSignedUrls((prev) => {
          const next = { ...prev };
          pathsToFetch.forEach((p, i) => {
            next[p] = urls[i] ?? "";
          });
          return next;
        });
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof Error ? cause.message : "Could not load screenshots",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [visibleExisting, signedUrls]);

  const totalCount = visibleExisting.length + added.length;
  const remainingSlots = Math.max(0, SCREENSHOTS_PER_TRADE_MAX - totalCount);

  const handleFiles = (incoming: FileList | File[] | null | undefined) => {
    if (!incoming) return;
    setError(null);
    const list = Array.from(incoming);
    if (list.length === 0) return;

    const accepted: File[] = [];
    let firstReject: string | null = null;

    for (const file of list) {
      if (accepted.length >= remainingSlots) {
        firstReject = firstReject ?? `Only ${SCREENSHOTS_PER_TRADE_MAX} screenshots per trade.`;
        break;
      }
      const v = validateScreenshot(file);
      if (!v.ok) {
        firstReject = firstReject ?? `${file.name}: ${v.reason}`;
        continue;
      }
      accepted.push(file);
    }

    if (firstReject) setError(firstReject);
    if (accepted.length > 0) {
      onChange({ added: [...added, ...accepted], removed });
    }
  };

  const removeExisting = (path: string) => {
    setError(null);
    onChange({ added, removed: [...removed, path] });
  };

  const restoreExisting = (path: string) => {
    setError(null);
    onChange({ added, removed: removed.filter((p) => p !== path) });
  };

  const removePending = (file: File) => {
    setError(null);
    onChange({ added: added.filter((f) => f !== file), removed });
  };

  const openPicker = () => {
    if (disabled || remainingSlots === 0) return;
    inputRef.current?.click();
  };

  const isFull = remainingSlots === 0;

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          if (!disabled && !isFull) setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !isFull) setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (disabled || isFull) return;
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "grid grid-cols-2 gap-2 rounded-lg border border-dashed border-transparent p-1 transition-colors sm:grid-cols-3 md:grid-cols-4",
          dragActive && "border-ring bg-muted/40",
        )}
      >
        {visibleExisting.map((path) => (
          <Thumbnail
            key={path}
            url={signedUrls[path]}
            label="Existing"
            onRemove={() => removeExisting(path)}
            disabled={disabled}
          />
        ))}
        {added.map((file) => (
          <PendingThumbnail
            key={`${file.name}-${file.size}-${file.lastModified}`}
            file={file}
            onRemove={() => removePending(file)}
            disabled={disabled}
          />
        ))}
        {!isFull && (
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            className={cn(
              "border-border bg-muted/20 hover:bg-muted/40 flex aspect-video flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs transition-colors",
              disabled && "pointer-events-none opacity-50",
            )}
          >
            <ImagePlus className="text-muted-foreground size-5" />
            <span className="text-muted-foreground">
              Click or drop · {remainingSlots} left
            </span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={SCREENSHOT_ACCEPT_ATTR}
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            if (inputRef.current) inputRef.current.value = "";
          }}
          disabled={disabled}
        />
      </div>

      <div className="flex items-center justify-between text-xs">
        <p className="text-muted-foreground">
          PNG, JPG, WEBP · max 5 MB each · up to {SCREENSHOTS_PER_TRADE_MAX}
        </p>
        {removed.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              const last = removed[removed.length - 1];
              if (last) restoreExisting(last);
            }}
            className="text-muted-foreground hover:text-foreground"
            disabled={disabled}
          >
            Undo last remove
          </button>
        ) : null}
      </div>

      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  );
}

function PendingThumbnail({
  file,
  onRemove,
  disabled,
}: {
  file: File;
  onRemove: () => void;
  disabled?: boolean;
}) {
  const imgRef = useRef<HTMLImageElement>(null);

  // The object URL lives exactly as long as this thumbnail shows the file.
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (imgRef.current) imgRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <ThumbnailFrame label="New" onRemove={onRemove} disabled={disabled}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} alt="New screenshot" className="h-full w-full object-cover" />
    </ThumbnailFrame>
  );
}

function Thumbnail({
  url,
  label,
  onRemove,
  disabled,
}: {
  url: string | undefined;
  label: string;
  onRemove: () => void;
  disabled?: boolean;
}) {
  return (
    <ThumbnailFrame label={label} onRemove={onRemove} disabled={disabled}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={`${label} screenshot`}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="text-muted-foreground flex h-full items-center justify-center">
          <Loader2 className="size-4 animate-spin" />
        </div>
      )}
    </ThumbnailFrame>
  );
}

function ThumbnailFrame({
  label,
  onRemove,
  disabled,
  children,
}: {
  label: string;
  onRemove: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="border-border relative aspect-video overflow-hidden rounded-md border bg-black/40">
      {children}
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label="Remove screenshot"
        className="bg-background/80 hover:bg-background absolute top-1.5 right-1.5 inline-flex size-6 items-center justify-center rounded-full border border-border backdrop-blur"
      >
        <X className="size-3" />
      </button>
      <span className="bg-background/80 absolute bottom-1.5 left-1.5 rounded px-1.5 py-0.5 text-[10px] font-medium tracking-wide uppercase backdrop-blur">
        {label}
      </span>
    </div>
  );
}
