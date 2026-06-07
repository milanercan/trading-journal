export const ACCOUNT_KINDS = ["eval", "xfa", "live", "sim"] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export const ACCOUNT_STATUSES = ["active", "blown", "passed", "paused"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export interface Account {
  id: string;
  name: string;
  kind: AccountKind;
  startingBalance: number | null;
  dailyLossLimit: number | null;
  maxLossLimit: number | null;
  status: AccountStatus;
  createdAt: string;
  updatedAt: string;
}
