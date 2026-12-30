"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { AccountField } from "@/components/accounts/account-field";
import { FormField } from "@/components/form-field";
import { SetupField } from "@/components/setups/setup-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { tradeRepo } from "@/lib/trades/repo";
import { tradeFormSchema, type TradeFormInput, type TradeFormValues } from "@/lib/validators";
import type { Trade } from "@/types/trade";
import {
  TRADE_BIASES,
  TRADE_RATINGS,
  TRADE_SESSIONS,
  EXECUTION_QUALITY_LABELS,
} from "@/types/trade";
import { ScreenshotUploader } from "@/components/trades/screenshot-uploader";
import {
  buildDefaultValues,
  capitalize,
  EMOTION_OPTIONS,
} from "@/components/trades/trade-form-values";

const ASSET_CLASS_OPTIONS = [
  { value: "futures", label: "Futures" },
  { value: "stock", label: "Stock" },
  { value: "etf", label: "ETF" },
  { value: "crypto", label: "Crypto" },
  { value: "forex", label: "Forex" },
  { value: "options", label: "Options" },
] as const;

const DIRECTION_OPTIONS = [
  { value: "long", label: "Long" },
  { value: "short", label: "Short" },
] as const;

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
] as const;

const EXECUTION_OPTIONS = ([1, 2, 3, 4, 5] as const).map((score) => ({
  value: String(score),
  label: `${score} — ${EXECUTION_QUALITY_LABELS[score]}`,
}));

// Base UI Select can't use "" as an item value, so optional-enum selects use a
// sentinel for the "none" choice and map it back to "" (schema collapses to null).
const NONE = "__none__";

const RATING_OPTIONS = [
  { value: NONE, label: "No rating" },
  ...TRADE_RATINGS.map((value) => ({ value, label: value })),
];

const SESSION_OPTIONS = [
  { value: NONE, label: "No session" },
  ...TRADE_SESSIONS.map((value) => ({ value, label: value })),
];

const BIAS_OPTIONS = [
  { value: NONE, label: "No bias" },
  ...TRADE_BIASES.map((value) => ({ value, label: capitalize(value) })),
];

interface TradeFormProps {
  mode: "create" | "edit";
  initialTrade?: Trade;
}

export function TradeForm({ mode, initialTrade }: TradeFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [added, setAdded] = useState<File[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);

  // zodResolver typing has known drift across zod 4.x minors against @hookform/resolvers — cast is runtime-safe.
  const resolver = zodResolver(tradeFormSchema as never) as Resolver<
    TradeFormInput,
    unknown,
    TradeFormValues
  >;

  const form = useForm<TradeFormInput, unknown, TradeFormValues>({
    resolver,
    defaultValues: buildDefaultValues(initialTrade),
    mode: "onBlur",
  });

  const status = useWatch({ control: form.control, name: "status" });
  const isClosed = status === "closed";
  const isNoTrade = useWatch({ control: form.control, name: "isNoTrade" });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      if (mode === "create") {
        const created = await tradeRepo.create(values, added);
        toast.success(
          created.isNoTrade
            ? `Saved no-trade for ${created.symbol}`
            : `Logged ${created.symbol} trade`,
        );
        router.push(`/trades/${created.id}`);
      } else if (initialTrade) {
        const updated = await tradeRepo.update(initialTrade.id, values, {
          added,
          removed,
        });
        toast.success(`Updated ${updated.symbol}`);
        router.push(`/trades/${updated.id}`);
      }
      router.refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save the trade");
      setSubmitting(false);
    }
  });

  const errors = form.formState.errors;

  // Shared between the full form and the short no-trade form.
  const setupField = (
    <Controller
      control={form.control}
      name="setupId"
      render={({ field }) => <SetupField value={field.value ?? ""} onChange={field.onChange} />}
    />
  );

  const symbolField = (
    <FormField label="Symbol" htmlFor="symbol" error={errors.symbol?.message}>
      <Input
        id="symbol"
        placeholder="NQ"
        autoComplete="off"
        autoCapitalize="characters"
        {...form.register("symbol")}
      />
    </FormField>
  );

  const entryAtField = (
    <FormField
      label={isNoTrade ? "Date and time" : "Entered at"}
      htmlFor="entryAt"
      error={errors.entryAt?.message}
    >
      <Input id="entryAt" type="datetime-local" {...form.register("entryAt")} />
    </FormField>
  );

  const sessionField = (
    <Controller
      control={form.control}
      name="session"
      render={({ field }) => (
        <FormField label="Session" htmlFor="session">
          <Select
            items={SESSION_OPTIONS}
            value={field.value ? String(field.value) : NONE}
            onValueChange={(value) => field.onChange(value && value !== NONE ? value : "")}
          >
            <SelectTrigger id="session" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SESSION_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className={cn(opt.value === NONE && "text-muted-foreground")}
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      )}
    />
  );

  const newsField = (
    <FormField label="News event" htmlFor="newsEvent" error={errors.newsEvent?.message}>
      <Input
        id="newsEvent"
        placeholder="FOMC, CPI, none…"
        autoComplete="off"
        {...form.register("newsEvent")}
      />
    </FormField>
  );

  const notesField = (
    <FormField
      label="Notes"
      htmlFor="notes"
      error={errors.notes?.message}
      hint={isNoTrade ? undefined : "What happened — the technical narrative."}
      className="sm:col-span-2"
    >
      <Textarea
        id="notes"
        rows={5}
        placeholder={
          isNoTrade
            ? "What you saw and why you didn't take it…"
            : "Setup, entry trigger, how price reacted…"
        }
        {...form.register("notes")}
      />
    </FormField>
  );

  const lessonsField = (
    <FormField
      label="Lessons"
      htmlFor="lessons"
      error={errors.lessons?.message}
      hint="What can you do better next time?"
      className="sm:col-span-2"
    >
      <Textarea
        id="lessons"
        rows={4}
        placeholder="Psychology, mistakes, corrections for next time…"
        {...form.register("lessons")}
      />
    </FormField>
  );

  const noTradeToggle = (
    <Controller
      control={form.control}
      name="isNoTrade"
      render={({ field }) => (
        <label
          htmlFor="isNoTrade"
          className="border-input bg-muted/20 hover:bg-muted/40 flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 transition-colors"
        >
          <div>
            <span className="text-sm font-medium">No-trade entry</span>
            <p className="text-muted-foreground text-xs">
              You watched but didn&apos;t take a position. Shows a shorter form.
            </p>
          </div>
          <input
            id="isNoTrade"
            type="checkbox"
            className="accent-primary size-4"
            checked={field.value ?? false}
            onChange={(e) => field.onChange(e.target.checked)}
          />
        </label>
      )}
    />
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {noTradeToggle}

      {isNoTrade ? (
        <Card>
          <CardHeader>
            <CardTitle>What you saw</CardTitle>
            <CardDescription>Just enough to remember why you stayed out.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {symbolField}
            {setupField}
            {entryAtField}
            {sessionField}
            {newsField}
            {notesField}
            {lessonsField}
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Trade</CardTitle>
              <CardDescription>What you traded and which way.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="accountId"
                render={({ field }) => (
                  <AccountField
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    autoSelect={mode === "create"}
                  />
                )}
              />

              {setupField}

              {symbolField}

              <Controller
                control={form.control}
                name="assetClass"
                render={({ field }) => (
                  <FormField
                    label="Asset class"
                    htmlFor="assetClass"
                    error={errors.assetClass?.message}
                  >
                    <Select
                      items={ASSET_CLASS_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="assetClass" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ASSET_CLASS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              />

              <Controller
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormField
                    label="Direction"
                    htmlFor="direction"
                    error={errors.direction?.message}
                  >
                    <Select
                      items={DIRECTION_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="direction" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DIRECTION_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              />

              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormField label="Status" htmlFor="status" error={errors.status?.message}>
                    <Select
                      items={STATUS_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="status" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Result</CardTitle>
              <CardDescription>
                Your dollar result for this trade — enter it directly. Negative for a loss.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Result (P&L $)"
                htmlFor="pnlOverride"
                error={errors.pnlOverride?.message}
              >
                <Input
                  id="pnlOverride"
                  type="number"
                  step="any"
                  placeholder="-417.80"
                  {...form.register("pnlOverride")}
                />
              </FormField>

              <FormField label="Contracts" htmlFor="contracts" error={errors.contracts?.message}>
                <Input
                  id="contracts"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  placeholder="2"
                  {...form.register("contracts")}
                />
              </FormField>

              <FormField
                label="Manual R"
                htmlFor="rMultipleManual"
                error={errors.rMultipleManual?.message}
                hint="Optional — your own R-multiple for this trade"
              >
                <Input
                  id="rMultipleManual"
                  type="number"
                  step="any"
                  placeholder="1.5"
                  {...form.register("rMultipleManual")}
                />
              </FormField>

              {entryAtField}

              {isClosed && (
                <FormField label="Exited at" htmlFor="exitAt" error={errors.exitAt?.message}>
                  <Input id="exitAt" type="datetime-local" {...form.register("exitAt")} />
                </FormField>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Context</CardTitle>
              <CardDescription>
                Setup quality, session, bias, and any news around it.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormField label="Rating" htmlFor="rating">
                    <Select
                      items={RATING_OPTIONS}
                      value={field.value ? String(field.value) : NONE}
                      onValueChange={(value) =>
                        field.onChange(value && value !== NONE ? value : "")
                      }
                    >
                      <SelectTrigger id="rating" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RATING_OPTIONS.map((opt) => (
                          <SelectItem
                            key={opt.value}
                            value={opt.value}
                            className={cn(opt.value === NONE && "text-muted-foreground")}
                          >
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              />
              {sessionField}
              <Controller
                control={form.control}
                name="bias"
                render={({ field }) => (
                  <FormField label="Bias" htmlFor="bias">
                    <Select
                      items={BIAS_OPTIONS}
                      value={field.value ? String(field.value) : NONE}
                      onValueChange={(value) =>
                        field.onChange(value && value !== NONE ? value : "")
                      }
                    >
                      <SelectTrigger id="bias" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {BIAS_OPTIONS.map((opt) => (
                          <SelectItem
                            key={opt.value}
                            value={opt.value}
                            className={cn(opt.value === NONE && "text-muted-foreground")}
                          >
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              />
              {newsField}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Process</CardTitle>
              <CardDescription>
                How you felt and how you executed — the part most journals skip.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="emotion"
                render={({ field }) => (
                  <FormField
                    label="Dominant emotion"
                    htmlFor="emotion"
                    error={errors.emotion?.message}
                  >
                    <Select
                      items={EMOTION_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="emotion" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EMOTION_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              />

              <Controller
                control={form.control}
                name="executionQuality"
                render={({ field }) => (
                  <FormField
                    label="Execution quality"
                    htmlFor="executionQuality"
                    error={errors.executionQuality?.message}
                  >
                    <Select
                      items={EXECUTION_OPTIONS}
                      value={String(field.value ?? "")}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <SelectTrigger id="executionQuality" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EXECUTION_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              />

              <Controller
                control={form.control}
                name="tags"
                render={({ field, fieldState }) => (
                  <FormField
                    label="Tags"
                    htmlFor="tags"
                    error={fieldState.error?.message}
                    hint="Press Enter or comma to add. Up to 10."
                    className="sm:col-span-2"
                  >
                    <TagsInput id="tags" value={field.value ?? []} onChange={field.onChange} />
                  </FormField>
                )}
              />

              {notesField}

              {lessonsField}
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Screenshots</CardTitle>
          <CardDescription>
            Optional. Attach charts, positions, or anything visual that helps the trade make sense
            later.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScreenshotUploader
            existingPaths={initialTrade?.screenshotPaths ?? []}
            added={added}
            removed={removed}
            onChange={(next) => {
              setAdded(next.added);
              setRemoved(next.removed);
            }}
            disabled={submitting}
          />
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={() => router.back()} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" />}
          {mode === "edit" ? "Save changes" : isNoTrade ? "Save no-trade" : "Log trade"}
        </Button>
      </div>
    </form>
  );
}

function TagsInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const MAX_TAGS = 10;

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/,+$/, "");
    if (!clean) return;
    if (value.includes(clean)) {
      setDraft("");
      return;
    }
    if (value.length >= MAX_TAGS) return;
    onChange([...value, clean]);
    setDraft("");
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  return (
    <div
      className={cn(
        "border-input focus-within:border-ring focus-within:ring-ring/50 dark:bg-input/30 flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border bg-transparent p-2 transition-colors focus-within:ring-3",
      )}
    >
      {value.map((tag) => (
        <Badge key={tag} variant="secondary" className="gap-1">
          {tag}
          <button
            type="button"
            onClick={() => removeTag(tag)}
            className="text-muted-foreground hover:text-foreground inline-flex"
            aria-label={`Remove ${tag}`}
          >
            <X className="size-3" />
          </button>
        </Badge>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag(draft);
          } else if (e.key === "Backspace" && !draft && value.length > 0) {
            removeTag(value[value.length - 1]);
          }
        }}
        onBlur={() => {
          if (draft.trim()) addTag(draft);
        }}
        className="placeholder:text-muted-foreground min-w-[120px] flex-1 border-none bg-transparent text-sm outline-none"
        placeholder={value.length === 0 ? "type and press Enter…" : ""}
      />
    </div>
  );
}
