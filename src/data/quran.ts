import { loadSurahRows, type AyahRow } from './quran/index';
import { SURAHS } from './surahs.generated';
import type { QuranRef, SurahMeta } from './types';

export { SURAHS };

export interface Ayah {
  surah: number;
  number: number;
  arabic: string;
  translationCyrillic: string;
}

const cache = new Map<number, Ayah[]>();

export function getSurah(number: number): SurahMeta | undefined {
  return SURAHS[number - 1];
}

export function getSurahAyahs(surahNumber: number): Ayah[] {
  const cached = cache.get(surahNumber);
  if (cached) return cached;
  const rows: AyahRow[] = loadSurahRows(surahNumber);
  const ayahs = rows.map(([arabic, translationCyrillic], index) => ({
    surah: surahNumber,
    number: index + 1,
    arabic,
    translationCyrillic,
  }));
  cache.set(surahNumber, ayahs);
  return ayahs;
}

export function getAyahRange(ref: QuranRef): Ayah[] {
  const ayahs = getSurahAyahs(ref.surah);
  const to = ref.to ?? ref.from;
  return ayahs.slice(ref.from - 1, to);
}

/** Arabic text of a reference with ayah-end markers (۝ + Arabic-Indic numerals). */
export function arabicForRef(ref: QuranRef): string {
  return getAyahRange(ref)
    .map((ayah) => `${ayah.arabic} ${ayahEndMarker(ayah.number)}`)
    .join(' ');
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(value: number): string {
  return String(value)
    .split('')
    .map((digit) => ARABIC_DIGITS[Number(digit)] ?? digit)
    .join('');
}

export function ayahEndMarker(number: number): string {
  return `۝${toArabicDigits(number)}`;
}

export const BISMILLAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';

/** Surahs that get a standalone Basmala header (all except Fotiha, where it is ayah 1, and Tavba). */
export function needsBismillahHeader(surahNumber: number): boolean {
  return surahNumber !== 1 && surahNumber !== 9;
}

const LATIN_FOLD: Readonly<Record<string, string>> = { "'": '', '’': '', 'ʻ': '', '-': '', ' ': '' };

export function normalizeQuery(value: string): string {
  return value
    .toLowerCase()
    .split('')
    .map((char) => LATIN_FOLD[char] ?? char)
    .join('')
    .replace(/x/g, 'h')
    .replace(/ou/g, 'u');
}

export function searchSurahs(query: string): SurahMeta[] {
  const trimmed = query.trim();
  if (!trimmed) return [...SURAHS];
  const asNumber = Number(trimmed);
  if (Number.isInteger(asNumber) && asNumber >= 1 && asNumber <= 114) {
    const exact = SURAHS[asNumber - 1];
    return exact ? [exact] : [];
  }
  const needle = normalizeQuery(trimmed);
  return SURAHS.filter(
    (surah) =>
      normalizeQuery(surah.nameUz).includes(needle) ||
      normalizeQuery(surah.meaningUz).includes(needle) ||
      surah.nameAr.includes(trimmed),
  );
}

/** Hand-picked ayahs for the "Ayah of the day" card. */
export const DAILY_AYAHS: readonly QuranRef[] = [
  { surah: 2, from: 152 },
  { surah: 2, from: 186 },
  { surah: 2, from: 286 },
  { surah: 3, from: 139 },
  { surah: 3, from: 159 },
  { surah: 13, from: 28 },
  { surah: 14, from: 7 },
  { surah: 29, from: 69 },
  { surah: 39, from: 53 },
  { surah: 40, from: 60 },
  { surah: 65, from: 3 },
  { surah: 94, from: 5, to: 6 },
  { surah: 2, from: 153 },
  { surah: 16, from: 97 },
  { surah: 20, from: 46 },
  { surah: 33, from: 41, to: 42 },
  { surah: 50, from: 16 },
  { surah: 55, from: 13 },
  { surah: 57, from: 4 },
  { surah: 8, from: 46 },
  { surah: 11, from: 115 },
  { surah: 12, from: 87 },
  { surah: 17, from: 23 },
  { surah: 25, from: 63 },
  { surah: 31, from: 17 },
  { surah: 49, from: 13 },
  { surah: 64, from: 11 },
  { surah: 67, from: 2 },
  { surah: 93, from: 3, to: 5 },
  { surah: 103, from: 1, to: 3 },
];

export { JUZ_STARTS } from './juz';
