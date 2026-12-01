/** Crypto assets shown as "1,234.5678 SOL" instead of ISO currency formatting. */
const CRYPTO_DECIMALS: Record<string, number> = { SOL: 4 };

export function formatCurrency(amount: number, currency: string): string {
  const cryptoDecimals = CRYPTO_DECIMALS[currency];
  if (cryptoDecimals !== undefined) {
    const n = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: cryptoDecimals }).format(amount);
    return `${n} ${currency}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Formats a YYYY-MM-DD date without timezone drift. */
export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/**
 * Formats an ISO date-time in UTC so server and browser render the same text,
 * e.g. "December 10, 2026, 15:00 UTC". Date-only values print without a time.
 */
export function formatDateTimeUTC(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return formatDate(iso);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const date = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).format(d);
  return `${date}, ${time} UTC`;
}
