import { toPersianDigits } from "./persian";

export interface JalaliDate {
  jy: number;
  jm: number; // 1..12
  jd: number; // 1..31
}

export const JALALI_MONTH_NAMES = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

export const JALALI_WEEKDAY_NAMES = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنج‌شنبه",
  "جمعه",
] as const;

export const JALALI_WEEKDAY_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

export const JALALI_WEEKDAY_IDS = [
  "sat",
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
] as const;

/* -------------------------------------------------------------------------- */
/* Astronomical / Standard Jalali Calendar Conversion (Borkowski / jalaali)   */
/* -------------------------------------------------------------------------- */

const JALALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
];

function div(a: number, b: number): number {
  return ~~(a / b);
}

function mod(a: number, b: number): number {
  return a - ~~(a / b) * b;
}

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const bl = JALALI_BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALALI_BREAKS[0];
  let jump = 0;

  if (jy < jp || jy >= JALALI_BREAKS[bl - 1]) {
    return { leap: 0, gy, march: 20 };
  }

  for (let i = 1; i < bl; i += 1) {
    const jm = JALALI_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) {
    leap = 4;
  }

  return { leap, gy, march };
}

export function isJalaliLeapYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

export function getJalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

export function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return (
    g2d(r.gy, 3, r.march) +
    (jm - 1) * 31 -
    div(jm, 7) * (jm - 7) +
    jd -
    1
  );
}

export function d2j(jdn: number): JalaliDate {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      const jm = 1 + div(k, 31);
      const jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  const jm = 7 + div(k, 30);
  const jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function jalaliToGregorianDate(date: JalaliDate): Date {
  const { gy, gm, gd } = d2g(j2d(date.jy, date.jm, date.jd));
  return new Date(Date.UTC(gy, gm - 1, gd, 12, 0, 0));
}

/**
 * Converts a real JS Date (in user's local timezone) to an accurate Persian Jalali date.
 */
export function gregorianDateToJalali(date: Date = new Date()): JalaliDate {
  return d2j(g2d(date.getFullYear(), date.getMonth() + 1, date.getDate()));
}

/**
 * Single Source of Truth for live "Today" computed dynamically from `new Date()`.
 */
export function getTodayJalali(): JalaliDate {
  return gregorianDateToJalali(new Date());
}

/**
 * Returns today's canonical Persian key (e.g. "۱۴۰۵/۰۹/۲۶").
 */
export function getTodayJalaliKey(): string {
  return formatJalaliKey(getTodayJalali());
}

/**
 * Returns today's full Persian header date (e.g. "پنج‌شنبه، ۲۶ آذر ۱۴۰۵").
 */
export function getTodayFullLabel(): string {
  return formatJalaliFullLabel(getTodayJalali());
}

/**
 * Returns short Persian day + month label (e.g. "۲۶ آذر").
 */
export function formatJalaliShortDayMonth(date: JalaliDate): string {
  const monthName = JALALI_MONTH_NAMES[date.jm - 1] ?? "";
  return toPersianDigits(`${date.jd} ${monthName}`);
}

/**
 * Clamps a day number safely inside a shifted Jalali month (e.g. previous/current/next month).
 */
export function getClampedDateInShiftedMonth(
  base: JalaliDate,
  monthOffset: number,
  preferredDay: number
): JalaliDate {
  const { jy, jm } = shiftJalaliMonth(base.jy, base.jm, monthOffset);
  const maxDay = getJalaliMonthLength(jy, jm);
  return {
    jy,
    jm,
    jd: Math.max(1, Math.min(maxDay, preferredDay)),
  };
}

export interface PersianWeekDaySlot {
  index: number; // 0 = شنبه .. 6 = جمعه
  id: string;
  label: string;
  shortDate: string;
  date: JalaliDate;
  key: string;
  isToday: boolean;
}

/**
 * Computes all 7 days (شنبه تا جمعه) of the Persian week containing `anchor`.
 */
export function getCurrentPersianWeekDays(
  anchor: JalaliDate = getTodayJalali(),
  today: JalaliDate = anchor
): PersianWeekDaySlot[] {
  const weekdayIdx = getPersianWeekdayIndex(anchor);
  const saturday = addJalaliDays(anchor, -weekdayIdx);

  return Array.from({ length: 7 }, (_, i) => {
    const date = addJalaliDays(saturday, i);
    return {
      index: i,
      id: JALALI_WEEKDAY_IDS[i] ?? `day_${i}`,
      label: JALALI_WEEKDAY_NAMES[i] ?? "",
      shortDate: formatJalaliShortDayMonth(date),
      date,
      key: formatJalaliKey(date),
      isToday: isSameJalaliDate(date, today),
    };
  });
}

/**
 * Returns Persian weekday index where 0 = شنبه, 1 = یکشنبه, ..., 6 = جمعه.
 */
export function getPersianWeekdayIndex(date: JalaliDate): number {
  const jsDay = jalaliToGregorianDate(date).getUTCDay(); // 0=Sun..6=Sat
  return (jsDay + 1) % 7;
}

export function addJalaliDays(date: JalaliDate, deltaDays: number): JalaliDate {
  return d2j(j2d(date.jy, date.jm, date.jd) + deltaDays);
}

export function shiftJalaliMonth(
  jy: number,
  jm: number,
  deltaMonths: number
): { jy: number; jm: number } {
  const totalMonths = jy * 12 + (jm - 1) + deltaMonths;
  const nextJy = Math.floor(totalMonths / 12);
  const nextJm = ((totalMonths % 12) + 12) % 12 + 1;
  return { jy: nextJy, jm: nextJm };
}

export function isSameJalaliDate(a: JalaliDate, b: JalaliDate): boolean {
  return a.jy === b.jy && a.jm === b.jm && a.jd === b.jd;
}

/**
 * Formats Jalali date into canonical Persian key, e.g. "۱۴۰۵/۰۹/۲۶".
 */
export function formatJalaliKey(date: JalaliDate): string {
  const y = String(date.jy);
  const m = String(date.jm).padStart(2, "0");
  const d = String(date.jd).padStart(2, "0");
  return toPersianDigits(`${y}/${m}/${d}`);
}

/**
 * Formats full human-readable Persian header date, e.g. "پنج‌شنبه، ۲۶ آذر ۱۴۰۵".
 */
export function formatJalaliFullLabel(date: JalaliDate): string {
  const weekday = JALALI_WEEKDAY_NAMES[getPersianWeekdayIndex(date)];
  const monthName = JALALI_MONTH_NAMES[date.jm - 1] ?? "";
  return toPersianDigits(`${weekday}، ${date.jd} ${monthName} ${date.jy}`);
}

/**
 * Parses Persian or ASCII Jalali date strings like "۱۴۰۵/۰۹/۲۶" or "1405-09-26".
 */
export function parseJalaliKey(raw?: string): JalaliDate | null {
  if (!raw) return null;
  const normalized = raw.replace(/[۰-۹]/g, (d) =>
    String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))
  );
  const parts = normalized.split(/[/-]/).map((p) => Number.parseInt(p, 10));
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [jy, jm, jd] = parts;
  if (jy < 1300 || jy > 1550 || jm < 1 || jm > 12) return null;
  const maxDay = getJalaliMonthLength(jy, jm);
  if (jd < 1 || jd > maxDay) return null;
  return { jy, jm, jd };
}

export interface CalendarGridCell {
  date: JalaliDate;
  key: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  weekdayIndex: number; // 0=شنبه..6=جمعه
}

/**
 * Builds a complete 7-column Saturday-to-Friday Persian month matrix (35 or 42 cells).
 */
export function buildJalaliMonthGrid(
  jy: number,
  jm: number,
  today: JalaliDate = getTodayJalali()
): CalendarGridCell[] {
  const firstDay: JalaliDate = { jy, jm, jd: 1 };
  const startOffset = getPersianWeekdayIndex(firstDay); // 0..6
  const daysInMonth = getJalaliMonthLength(jy, jm);
  const totalCells = startOffset + daysInMonth <= 35 ? 35 : 42;

  const firstGridDate = addJalaliDays(firstDay, -startOffset);
  const cells: CalendarGridCell[] = [];

  for (let i = 0; i < totalCells; i += 1) {
    const date = addJalaliDays(firstGridDate, i);
    cells.push({
      date,
      key: formatJalaliKey(date),
      isCurrentMonth: date.jy === jy && date.jm === jm,
      isToday: isSameJalaliDate(date, today),
      weekdayIndex: i % 7,
    });
  }

  return cells;
}

/**
 * Builds the 7 days (شنبه تا جمعه) of the week containing `anchor`.
 */
export function buildJalaliWeek(
  anchor: JalaliDate,
  today: JalaliDate = getTodayJalali()
): CalendarGridCell[] {
  const weekdayIdx = getPersianWeekdayIndex(anchor);
  const saturday = addJalaliDays(anchor, -weekdayIdx);

  return Array.from({ length: 7 }, (_, i) => {
    const date = addJalaliDays(saturday, i);
    return {
      date,
      key: formatJalaliKey(date),
      isCurrentMonth: date.jm === anchor.jm && date.jy === anchor.jy,
      isToday: isSameJalaliDate(date, today),
      weekdayIndex: i,
    };
  });
}

/**
 * Parses Persian/ASCII time strings (e.g. "۱۰:۳۰ صبح", "۱۸:۰۰ عصر", "14:30")
 * into minutes since midnight (0..1439). Returns null for untimed / all-day tasks.
 */
export function parseTaskTimeToMinutes(time?: string): number | null {
  if (!time || !time.trim()) return null;
  const ascii = time.replace(/[۰-۹]/g, (d) =>
    String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))
  );
  const match = ascii.match(/(\d{1,2})(?::(\d{2}))?/);
  if (!match) return null;

  let hour = Number.parseInt(match[1], 10);
  const minute = match[2] ? Number.parseInt(match[2], 10) : 0;
  if (Number.isNaN(hour) || Number.isNaN(minute) || hour > 23 || minute > 59) {
    return null;
  }

  const isAfternoon =
    time.includes("عصر") ||
    time.includes("شب") ||
    time.includes("بعدازظهر") ||
    ascii.toLowerCase().includes("pm");
  const isMorning =
    time.includes("صبح") || ascii.toLowerCase().includes("am");

  if (isAfternoon && hour < 12) {
    hour += 12;
  } else if (isMorning && hour === 12) {
    hour = 0;
  }

  return hour * 60 + minute;
}

/**
 * Formats an hour slot (8..22) according to the user's 12h or 24h time format setting.
 */
export function formatHourSlot(hour: number, format: "12h" | "24h"): string {
  if (format === "24h") {
    return toPersianDigits(`${String(hour).padStart(2, "0")}:00`);
  }
  const suffix = hour < 12 ? "ق.ظ" : "ب.ظ";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return toPersianDigits(`${h12}:00 ${suffix}`);
}
