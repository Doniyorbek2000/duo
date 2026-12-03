import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla, HighLatitudeRule } from 'adhan';

export interface City {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  /** Minutes east of UTC. All Uzbekistan cities are UTC+5 with no DST. */
  utcOffset: number;
}

export const CITIES: readonly City[] = [
  { id: 'toshkent', name: 'Toshkent', latitude: 41.2995, longitude: 69.2401, utcOffset: 300 },
  { id: 'samarqand', name: 'Samarqand', latitude: 39.6542, longitude: 66.9597, utcOffset: 300 },
  { id: 'buxoro', name: 'Buxoro', latitude: 39.7747, longitude: 64.4286, utcOffset: 300 },
  { id: 'andijon', name: 'Andijon', latitude: 40.7821, longitude: 72.3442, utcOffset: 300 },
  { id: 'namangan', name: 'Namangan', latitude: 40.9983, longitude: 71.6726, utcOffset: 300 },
  { id: 'fargona', name: "Farg'ona", latitude: 40.3864, longitude: 71.7864, utcOffset: 300 },
  { id: 'qoqon', name: "Qo'qon", latitude: 40.5286, longitude: 70.9425, utcOffset: 300 },
  { id: 'margilon', name: "Marg'ilon", latitude: 40.4711, longitude: 71.7247, utcOffset: 300 },
  { id: 'nukus', name: 'Nukus', latitude: 42.4531, longitude: 59.6103, utcOffset: 300 },
  { id: 'urganch', name: 'Urganch', latitude: 41.55, longitude: 60.6333, utcOffset: 300 },
  { id: 'xiva', name: 'Xiva', latitude: 41.3783, longitude: 60.3639, utcOffset: 300 },
  { id: 'qarshi', name: 'Qarshi', latitude: 38.8606, longitude: 65.7891, utcOffset: 300 },
  { id: 'shahrisabz', name: 'Shahrisabz', latitude: 39.0578, longitude: 66.8342, utcOffset: 300 },
  { id: 'termiz', name: 'Termiz', latitude: 37.2242, longitude: 67.2783, utcOffset: 300 },
  { id: 'jizzax', name: 'Jizzax', latitude: 40.1158, longitude: 67.8422, utcOffset: 300 },
  { id: 'guliston', name: 'Guliston', latitude: 40.4897, longitude: 68.7842, utcOffset: 300 },
  { id: 'navoiy', name: 'Navoiy', latitude: 40.1039, longitude: 65.3739, utcOffset: 300 },
  { id: 'nurafshon', name: 'Nurafshon', latitude: 41.0408, longitude: 69.3586, utcOffset: 300 },
  { id: 'chirchiq', name: 'Chirchiq', latitude: 41.4689, longitude: 69.5822, utcOffset: 300 },
  { id: 'olmaliq', name: 'Olmaliq', latitude: 40.8447, longitude: 69.5983, utcOffset: 300 },
];

export const DEFAULT_CITY_ID = 'toshkent';

export type PrayerMethodId = 'uzbekistan' | 'mwl' | 'karachi';

export const PRAYER_METHODS: readonly { id: PrayerMethodId; label: string; note: string }[] = [
  { id: 'uzbekistan', label: "O'zbekiston (Hanafiy)", note: 'Bomdod/Xufton 15°, Asr — Hanafiy' },
  { id: 'mwl', label: 'Muslim World League', note: 'Bomdod 18°, Xufton 17°, Asr — Hanafiy' },
  { id: 'karachi', label: 'Karachi universiteti', note: 'Bomdod/Xufton 18°, Asr — Hanafiy' },
];

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export const PRAYER_LABELS: Readonly<Record<PrayerKey, string>> = {
  fajr: 'Bomdod',
  sunrise: 'Quyosh',
  dhuhr: 'Peshin',
  asr: 'Asr',
  maghrib: 'Shom',
  isha: 'Xufton',
};

export const PRAYER_ORDER: readonly PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface DayPrayerTimes {
  date: Date;
  times: Record<PrayerKey, Date>;
}

export function findCity(cityId: string): City {
  return CITIES.find((city) => city.id === cityId) ?? (CITIES[0] as City);
}

function buildParams(method: PrayerMethodId) {
  const params =
    method === 'mwl'
      ? CalculationMethod.MuslimWorldLeague()
      : method === 'karachi'
        ? CalculationMethod.Karachi()
        : CalculationMethod.Other();
  if (method === 'uzbekistan') {
    params.fajrAngle = 15;
    params.ishaAngle = 15;
  }
  params.madhab = Madhab.Hanafi;
  params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;
  return params;
}

/** Calendar date (y/m/d) as seen in the city's timezone. */
function cityLocalDate(now: Date, city: City): Date {
  const shifted = new Date(now.getTime() + city.utcOffset * 60_000);
  return new Date(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
}

export function computeDayTimes(city: City, method: PrayerMethodId, localDate: Date): DayPrayerTimes {
  const coordinates = new Coordinates(city.latitude, city.longitude);
  const times = new PrayerTimes(coordinates, localDate, buildParams(method));
  return {
    date: localDate,
    times: {
      fajr: times.fajr,
      sunrise: times.sunrise,
      dhuhr: times.dhuhr,
      asr: times.asr,
      maghrib: times.maghrib,
      isha: times.isha,
    },
  };
}

export function computeToday(city: City, method: PrayerMethodId, now: Date = new Date()): DayPrayerTimes {
  return computeDayTimes(city, method, cityLocalDate(now, city));
}

export interface NextPrayer {
  key: PrayerKey;
  at: Date;
  /** The prayer whose time is currently running (if any). */
  current: PrayerKey | null;
}

export function findNextPrayer(city: City, method: PrayerMethodId, now: Date = new Date()): NextPrayer {
  const today = computeToday(city, method, now);
  let current: PrayerKey | null = null;
  for (const key of PRAYER_ORDER) {
    const at = today.times[key];
    if (at.getTime() > now.getTime()) {
      return { key, at, current };
    }
    if (key !== 'sunrise') current = key;
  }
  const local = cityLocalDate(now, city);
  const tomorrow = computeDayTimes(city, method, new Date(local.getFullYear(), local.getMonth(), local.getDate() + 1));
  return { key: 'fajr', at: tomorrow.times.fajr, current: 'isha' };
}

/** HH:MM in the city's timezone regardless of device timezone. */
export function formatCityTime(date: Date, city: City): string {
  const shifted = new Date(date.getTime() + city.utcOffset * 60_000);
  const hours = String(shifted.getUTCHours()).padStart(2, '0');
  const minutes = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatCountdown(milliseconds: number): string {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}

export function qiblaDirection(city: City): number {
  return Qibla(new Coordinates(city.latitude, city.longitude));
}
