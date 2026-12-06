/** 184200 → "184.2K", 4800 → "4,800" */
export function fmtMoney(n: number): string {
  n = Math.floor(n);
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e5) return (n / 1e3).toFixed(1) + 'K';
  return n.toLocaleString('en-US');
}
