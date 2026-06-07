import { z } from "zod";
import {
  TRADE_BIASES,
  TRADE_EMOTIONS,
  TRADE_RATINGS,
  TRADE_SESSIONS,
} from "@/types/trade";

const requiredIsoDate = z
  .string()
  .min(1, "Required")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date");

// Optional number that must be > 0 when present (e.g. contracts).
const optionalPositiveNumber = z
  .union([z.literal(""), z.null(), z.undefined(), z.coerce.number()])
  .transform((value) => {
    if (value === "" || value === null || value === undefined) return null;
    return value as number;
  })
  .refine(
    (value) => value === null || (Number.isFinite(value) && value > 0),
    "Must be greater than zero",
  );

// Optional number that may be negative (e.g. P&L result, manual R).
const optionalSignedNumber = z
  .union([z.literal(""), z.null(), z.undefined(), z.coerce.number()])
  .transform((value) => {
    if (value === "" || value === null || value === undefined) return null;
    return value as number;
  })
  .refine(
    (value) => value === null || Number.isFinite(value),
    "Must be a number",
  );

const optionalIsoDate = z
  .union([z.literal(""), z.null(), z.undefined(), z.string()])
  .transform((value) => {
    if (value === "" || value === null || value === undefined) return null;
    return value as string;
  })
  .refine(
    (value) => value === null || !Number.isNaN(Date.parse(value)),
    "Invalid date",
  );

function optionalText(maxLength: number, tooLongMessage: string) {
  return z
    .union([z.literal(""), z.null(), z.undefined(), z.string()])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return null;
      return value as string;
    })
    .refine(
      (value) => value === null || value.length <= maxLength,
      tooLongMessage,
    );
}

// Optional enum: "" / null / undefined collapse to null, otherwise must match.
function optionalEnum<const T extends readonly [string, ...string[]]>(values: T) {
  return z
    .union([z.literal(""), z.null(), z.undefined(), z.enum(values)])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return null;
      return value as T[number];
    });
}

export const tradeFormSchema = z
  .object({
    symbol: z
      .string()
      .min(1, "Symbol is required")
      .max(20, "Symbol is too long")
      .transform((value) => value.trim().toUpperCase()),
    assetClass: z.enum(["stock", "etf", "crypto", "forex", "futures", "options"]),
    direction: z.enum(["long", "short"]),
    status: z.enum(["open", "closed"]),

    entryAt: requiredIsoDate,
    exitAt: optionalIsoDate,

    // Direct-P&L (futures) fields
    pnlOverride: optionalSignedNumber,
    contracts: optionalPositiveNumber,
    rMultipleManual: optionalSignedNumber,
    isNoTrade: z.boolean().default(false),

    // Context
    rating: optionalEnum(TRADE_RATINGS),
    session: optionalEnum(TRADE_SESSIONS),
    bias: optionalEnum(TRADE_BIASES),
    newsEvent: optionalText(200, "News note is too long"),

    // Process
    emotion: z.enum(TRADE_EMOTIONS),
    executionQuality: z.coerce
      .number()
      .int()
      .min(1, "Score must be 1-5")
      .max(5, "Score must be 1-5"),
    tags: z.array(z.string().min(1).max(32)).max(10, "Up to 10 tags").default([]),
    notes: optionalText(2000, "Notes are too long"),
    lessons: optionalText(2000, "Lessons are too long"),
  })
  .superRefine((value, ctx) => {
    // A closed, real trade needs a dollar result. No-trade entries are exempt.
    if (value.status === "closed" && !value.isNoTrade && value.pnlOverride === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pnlOverride"],
        message: "Result is required for closed trades",
      });
    }

    if (value.exitAt && Date.parse(value.exitAt) < Date.parse(value.entryAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["exitAt"],
        message: "Exit time must be after entry time",
      });
    }
  });

export type TradeFormInput = z.input<typeof tradeFormSchema>;
export type TradeFormValues = z.output<typeof tradeFormSchema>;
