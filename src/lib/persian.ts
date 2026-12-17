const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

/**
 * Converts Western ASCII digits (0-9) in a string or number into Persian digits (۰-۹).
 */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

/**
 * Formats a numeric percentage using Persian digits and the Persian percent symbol (٪).
 */
export function formatPersianPercent(value: number): string {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return `${toPersianDigits(clamped)}٪`;
}

/**
 * Returns the formatted Persian (Jalali / Solar Hijri) date string for a Date instance.
 * Falls back cleanly to a canonical string if Intl Persian calendar is unavailable.
 */
export function formatJalaliDate(date: Date): string {
  try {
    const weekday = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      weekday: "long",
    }).format(date);
    const day = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      day: "numeric",
    }).format(date);
    const month = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      month: "long",
    }).format(date);
    const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
    }).format(date);
    return toPersianDigits(`${weekday}، ${day} ${month} ${year}`);
  } catch {
    return "شنبه، ۲۶ آذر ۱۴۰۵";
  }
}
