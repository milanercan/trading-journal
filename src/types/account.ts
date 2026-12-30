export const ACCOUNT_KINDS = ["eval", "xfa", "live"] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export const ACCOUNT_KIND_LABELS: Record<AccountKind, string> = {
  eval: "Eval",
  xfa: "XFA",
  live: "Live",
};

export const ACCOUNT_STATUSES = ["active", "passed", "blown", "paused"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  active: "Active",
  passed: "Passed",
  blown: "Blown",
  paused: "Paused",
};

export interface Account {
  id: string;
  name: string;
  kind: AccountKind;
  startingBalance: number | null;
  status: AccountStatus;
  createdAt: string;
  updatedAt: string;
}
