"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import { AccountField } from "@/components/accounts/account-field";
import { FormField } from "@/components/form-field";
import { SetupField } from "@/components/setups/setup-field";
import { buildDefaultValues, EMOTION_OPTIONS } from "@/components/trades/trade-form-values";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { notifyTradesChanged } from "@/lib/trades/events";
import { tradeRepo } from "@/lib/trades/repo";
import { tradeFormSchema, type TradeFormInput, type TradeFormValues } from "@/lib/validators";

const DIRECTIONS = [
  { value: "long", label: "Long", icon: ArrowUp },
  { value: "short", label: "Short", icon: ArrowDown },
] as const;

interface QuickTradeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickTradeSheet({ open, onOpenChange }: QuickTradeSheetProps) {
  return (
    // A stray click next to the sheet must not throw away what was typed.
    <Sheet open={open} onOpenChange={onOpenChange} disablePointerDismissal>
      <SheetContent className="overflow-y-auto data-[side=right]:w-full">
        <SheetHeader>
          <SheetTitle>New trade</SheetTitle>
          <SheetDescription>
            Just the essentials.{" "}
            <Link
              href="/trades/new"
              onClick={() => onOpenChange(false)}
              className="hover:text-foreground underline underline-offset-3"
            >
              Use the full form
            </Link>{" "}
            for open trades and no-trades.
          </SheetDescription>
        </SheetHeader>
        <QuickTradeForm onDone={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}

function QuickTradeForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<TradeFormInput, unknown, TradeFormValues>({
    // Same zod 4 typing drift as in the full form; the cast is runtime-safe.
    resolver: zodResolver(tradeFormSchema as never) as Resolver<
      TradeFormInput,
      unknown,
      TradeFormValues
    >,
    // There is only one time field, so leave the exit empty instead of guessing.
    defaultValues: { ...buildDefaultValues(), exitAt: "" },
    mode: "onBlur",
  });
  const errors = form.formState.errors;

  const save = (addDetails: boolean) =>
    form.handleSubmit(async (values) => {
      setSubmitting(true);
      try {
        const created = await tradeRepo.create(values);
        toast.success(`Logged ${created.symbol} trade`);
        notifyTradesChanged();
        onDone();
        if (addDetails) router.push(`/trades/${created.id}/edit`);
      } catch (cause) {
        toast.error(cause instanceof Error ? cause.message : "Could not save the trade");
        setSubmitting(false);
      }
    });

  return (
    <form onSubmit={save(false)} className="flex flex-1 flex-col gap-4 px-4 pb-4">
      <FormField label="Symbol" htmlFor="symbol" error={errors.symbol?.message}>
        <Input
          id="symbol"
          placeholder="NQ"
          autoComplete="off"
          autoCapitalize="characters"
          {...form.register("symbol")}
        />
      </FormField>

      <Controller
        control={form.control}
        name="direction"
        render={({ field }) => (
          <div role="group" aria-label="Direction" className="grid grid-cols-2 gap-2">
            {DIRECTIONS.map(({ value, label, icon: Icon }) => (
              <Button
                key={value}
                type="button"
                variant={field.value === value ? "secondary" : "outline"}
                aria-pressed={field.value === value}
                className={field.value === value ? "ring-ring ring-1" : "text-muted-foreground"}
                onClick={() => field.onChange(value)}
              >
                <Icon />
                {label}
              </Button>
            ))}
          </div>
        )}
      />

      <FormField
        label="Result (P&L $)"
        htmlFor="pnlOverride"
        error={errors.pnlOverride?.message}
        hint="Negative for a loss."
      >
        <Input
          id="pnlOverride"
          type="number"
          step="any"
          placeholder="-417.80"
          {...form.register("pnlOverride")}
        />
      </FormField>

      <FormField label="Entered at" htmlFor="entryAt" error={errors.entryAt?.message}>
        <Input id="entryAt" type="datetime-local" {...form.register("entryAt")} />
      </FormField>

      <Controller
        control={form.control}
        name="accountId"
        render={({ field }) => (
          <AccountField value={field.value ?? ""} onChange={field.onChange} autoSelect />
        )}
      />
      <Controller
        control={form.control}
        name="setupId"
        render={({ field }) => <SetupField value={field.value ?? ""} onChange={field.onChange} />}
      />

      <Controller
        control={form.control}
        name="emotion"
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="emotion">Dominant emotion</Label>
            <Select items={EMOTION_OPTIONS} value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="emotion" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EMOTION_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      />

      <FormField label="Notes" htmlFor="notes" error={errors.notes?.message}>
        <Textarea
          id="notes"
          rows={3}
          placeholder="What happened, in a sentence or two…"
          {...form.register("notes")}
        />
      </FormField>

      <div className="mt-auto flex flex-col gap-2 pt-2">
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" />}
          Log trade
        </Button>
        <Button type="button" variant="ghost" disabled={submitting} onClick={save(true)}>
          Log and add details
        </Button>
      </div>
    </form>
  );
}
