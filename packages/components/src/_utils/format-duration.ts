/** Formats milliseconds as "850ms", "1.2s", or "2m 5s". */
export function formatDuration(ms: number): string {
  const value = Math.max(0, ms);
  if (value < 1000) return `${Math.round(value)}ms`;
  const seconds = Math.round(value / 100) / 10;
  if (seconds < 60) return `${seconds}s`;
  const total = Math.round(value / 1000);
  const rest = total % 60;
  return `${Math.floor(total / 60)}m${rest ? ` ${rest}s` : ''}`;
}
