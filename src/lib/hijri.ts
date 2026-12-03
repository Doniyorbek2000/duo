/** Tabular (Kuwaiti) Hijri calendar conversion. Accurate to ±1 day vs. moon sighting. */

export const HIJRI_MONTHS_UZ = [
  'Muharram', 'Safar', 'Rabiul avval', 'Rabiul oxir', 'Jumodul avval', 'Jumodul oxir',
  'Rajab', "Sha'bon", 'Ramazon', 'Shavvol', "Zulqa'da", 'Zulhijja',
] as const;

export const GREGORIAN_MONTHS_UZ = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr',
] as const;

export const WEEKDAYS_UZ = [
  'Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba',
] as const;

export interface HijriDate {
  year: number;
  month: number; // 1..12
  day: number;
}

function julianDayFromGregorian(year: number, month: number, day: number): number {
  const a = Math.trunc((month - 14) / 12);
  return (
    Math.trunc((1461 * (year + 4800 + a)) / 4) +
    Math.trunc((367 * (month - 2 - 12 * a)) / 12) -
    Math.trunc((3 * Math.trunc((year + 4900 + a) / 100)) / 4) +
    day -
    32075
  );
}

export function toHijri(date: Date, offsetDays = 0): HijriDate {
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offsetDays);
  const jd = julianDayFromGregorian(shifted.getFullYear(), shifted.getMonth() + 1, shifted.getDate());
  let l = jd - 1948440 + 10632;
  const n = Math.trunc((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.trunc((10985 - l) / 5316) * Math.trunc((50 * l) / 17719) +
    Math.trunc(l / 5670) * Math.trunc((43 * l) / 15238);
  l =
    l -
    Math.trunc((30 - j) / 15) * Math.trunc((17719 * j) / 50) -
    Math.trunc(j / 16) * Math.trunc((15238 * j) / 43) +
    29;
  const month = Math.trunc((24 * l) / 709);
  const day = l - Math.trunc((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

export function formatHijri(hijri: HijriDate): string {
  return `${hijri.day} ${HIJRI_MONTHS_UZ[hijri.month - 1] ?? ''} ${hijri.year} h.`;
}

export function formatGregorian(date: Date): string {
  return `${date.getDate()} ${GREGORIAN_MONTHS_UZ[date.getMonth()] ?? ''} ${date.getFullYear()}`;
}

export function weekdayName(date: Date): string {
  return WEEKDAYS_UZ[date.getDay()] ?? '';
}
