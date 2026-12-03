export interface SurahMeta {
  number: number;
  nameUz: string;
  meaningUz: string;
  nameAr: string;
  revelation: 'makka' | 'madina';
  ayahCount: number;
  juz: number;
  page: number;
}

export interface QuranRef {
  surah: number;
  from: number;
  to?: number;
}

export interface Dua {
  id: string;
  category: string;
  title: string;
  /** Arabic text. Omitted for Quranic duas — taken from the bundled mushaf via `quran`. */
  arabic?: string;
  quran?: QuranRef;
  transliteration: string;
  meaning: string;
  source: string;
  repeat?: number;
  note?: string;
}

export interface DuaCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  tint: string;
}

export interface IstighfarFormula {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  source: string;
  target: number;
  virtue: string;
}

export interface DivineName {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: string;
  reflection: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string];
  answer: 0 | 1 | 2;
  explanation: string;
  topic: 'quran' | 'anbiyo' | 'sira' | 'ibodat' | 'aqida' | 'tarix';
}

export interface DhikrPreset {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  target: number;
  /** Next preset in a sequence (e.g. post-prayer tasbih), if any. */
  next?: string;
}
