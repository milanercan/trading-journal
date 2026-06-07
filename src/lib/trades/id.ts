export function generateTradeId(): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `trd_${Date.now().toString(36)}_${random}`;
}
