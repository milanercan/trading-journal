export const REVIEW_PERIODS = ["30", "90", "all"] as const;
export type ReviewPeriod = (typeof REVIEW_PERIODS)[number];

export const REVIEW_PERIOD_LABELS: Record<ReviewPeriod, string> = {
  "30": "Last 30 days",
  "90": "Last 90 days",
  all: "All time",
};

export interface ReviewFinding {
  title: string;
  detail: string;
  /** The trades this finding is based on. */
  tradeIds: string[];
}

export interface ReviewContent {
  summary: string;
  strengths: ReviewFinding[];
  mistakes: ReviewFinding[];
  nextSteps: string[];
}

export interface Review {
  id: string;
  period: ReviewPeriod;
  tradeCount: number;
  content: ReviewContent;
  model: string;
  inputTokens: number;
  outputTokens: number;
  createdAt: string;
}
