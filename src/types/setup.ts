export const SETUP_COLORS = [
  "#a855f7",
  "#3b82f6",
  "#06b6d4",
  "#22c55e",
  "#eab308",
  "#f97316",
  "#ef4444",
  "#ec4899",
] as const;

export const SETUP_COLOR_NAMES: Record<string, string> = {
  "#a855f7": "Purple",
  "#3b82f6": "Blue",
  "#06b6d4": "Cyan",
  "#22c55e": "Green",
  "#eab308": "Yellow",
  "#f97316": "Orange",
  "#ef4444": "Red",
  "#ec4899": "Pink",
};

export interface Setup {
  id: string;
  code: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}
