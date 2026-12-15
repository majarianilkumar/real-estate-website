const SYMBOLS: Record<string, string> = { EUR: "€", USD: "$", GBP: "£" };

/** €7.2M, €420k, or the full figure when compact is false. */
export function money(value: number, currency = "EUR", compact = true): string {
  if (!compact) {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  }
  const sym = SYMBOLS[currency] ?? `${currency} `;
  const trim = (n: number) => String(Number(n.toFixed(n >= 10 ? 1 : 2)));
  if (Math.abs(value) >= 1_000_000) return `${sym}${trim(value / 1_000_000)}M`;
  if (Math.abs(value) >= 1_000) return `${sym}${Math.round(value / 1_000)}k`;
  return `${sym}${Math.round(value)}`;
}

export function shortDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso + "T12:00:00"),
  );
}

export function monthYear(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(new Date(iso + "T12:00:00"));
}

export function pct(value: number, total: number): number {
  return total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0;
}
