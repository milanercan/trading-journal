import { z } from "zod";
import { ACCOUNT_KINDS, ACCOUNT_STATUSES } from "@/types/account";
import { SETUP_COLORS } from "@/types/setup";
import { TRADE_BIASES, TRADE_EMOTIONS, TRADE_RATINGS, TRADE_SESSIONS } from "@/types/trade";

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
  .refine((value) => value === null || Number.isFinite(value), "Must be a number");

const optionalIsoDate = z
  .union([z.literal(""), z.null(), z.undefined(), z.string()])
  .transform((value) => {
    if (value === "" || value === null || value === undefined) return null;
    return value as string;
  })
  .refine((value) => value === null || !Number.isNaN(Date.parse(value)), "Invalid date");

function optionalText(maxLength: number, tooLongMessage: string) {
  return z
    .union([z.literal(""), z.null(), z.undefined(), z.string()])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return null;
      return value as string;
    })
    .refine((value) => value === null || value.length <= maxLength, tooLongMessage);
}

// Optional enum: "" / null / undefined collapse to null, otherwise must match.
function optionalEnum<const T extends readonly [string, ...string[]]>(values: T) {
  return z.union([z.literal(""), z.null(), z.undefined(), z.enum(values)]).transform((value) => {
    if (value === "" || value === null || value === undefined) return null;
    return value as T[number];
  });
}

// Fields the form hides can still hold values, for example the prefilled exit
// time. Drop them first so they are neither validated nor saved.
function dropHiddenFields(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) return raw;
  const values = raw as Record<string, unknown>;
  if (values.isNoTrade) {
    return {
      ...values,
      status: "closed",
      accountId: "",
      exitAt: "",
      pnlOverride: "",
      contracts: "",
      rMultipleManual: "",
    };
  }
  return values.status === "open" ? { ...values, exitAt: "" } : values;
}

const tradeFields = z
  .object({
    symbol: z
      .string()
      .min(1, "Symbol is required")
      .max(20, "Symbol is too long")
      .transform((value) => value.trim().toUpperCase()),
    assetClass: z.enum(["stock", "etf", "crypto", "forex", "futures", "options"]),
    direction: z.enum(["long", "short"]),
    status: z.enum(["open", "closed"]),
    accountId: optionalText(64, "Invalid account"),
    setupId: optionalText(64, "Invalid setup"),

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

export const tradeFormSchema = z.preprocess(dropHiddenFields, tradeFields);

export const accountFormSchema = z.object({
  name: z.string().trim().min(1, "Give the account a name").max(60, "Name is too long"),
  kind: z.enum(ACCOUNT_KINDS),
  status: z.enum(ACCOUNT_STATUSES),
  startingBalance: optionalPositiveNumber.refine(
    (value) => value === null || value <= 1_000_000_000,
    "Starting balance is too large",
  ),
});

export type AccountFormValues = z.output<typeof accountFormSchema>;

export const setupFormSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, "Give the setup a short code")
    .max(8, "Keep the code to 8 characters"),
  name: z.string().trim().max(60, "Name is too long"),
  color: z.enum(SETUP_COLORS),
});

export type SetupFormValues = z.output<typeof setupFormSchema>;

export type TradeFormInput = z.input<typeof tradeFields>;
export type TradeFormValues = z.output<typeof tradeFormSchema>;
