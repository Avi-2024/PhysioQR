/**
 * Safari (WebKit) on iOS strictly conforms to ECMAScript specifications:
 * 1. Space-separated dates (e.g. "2026-08-15 14:30:00") produce `Invalid Date`.
 * 2. Calling `toLocaleDateString()` or `toLocaleString()` on an invalid date
 *    throws `RangeError: date value is not finite in DateTimeFormat.format()`.
 *
 * This utility standardizes parsing and guards against formatting exceptions.
 */

export function parseSafeDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const str = String(value).trim();
  if (!str) return null;

  // Convert "YYYY-MM-DD HH:mm:ss" or similar space-separated dates to ISO "YYYY-MM-DDTHH:mm:ss"
  const normalized = str.includes(' ') && !str.includes('T') ? str.replace(' ', 'T') : str;
  const parsed = new Date(normalized);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  // Fallback direct attempt
  const fallback = new Date(str);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function formatSafeDate(
  value: unknown,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' },
  fallback = '—'
): string {
  const date = parseSafeDate(value);
  if (!date) return fallback;
  try {
    return date.toLocaleDateString('en-IN', options);
  } catch {
    return fallback;
  }
}

export function formatSafeDateTime(
  value: unknown,
  options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
  fallback = '—'
): string {
  const date = parseSafeDate(value);
  if (!date) return fallback;
  try {
    return date.toLocaleString('en-IN', options);
  } catch {
    return fallback;
  }
}
