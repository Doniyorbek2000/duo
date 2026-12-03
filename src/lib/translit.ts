/**
 * Uzbek Cyrillic → Latin transliteration following the 1995 official
 * alphabet rules (е → ye at word start / after vowels, ц → s / ts, etc.).
 */

const VOWELS = new Set(['а', 'е', 'ё', 'и', 'о', 'у', 'э', 'ю', 'я', 'ў']);
const SIGNS = new Set(['ъ', 'ь']);

const BASE: Readonly<Record<string, string>> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
  ф: 'f', х: 'x', ч: 'ch', ш: 'sh', щ: 'sh', ъ: "'", ь: '', э: 'e', ю: 'yu', я: 'ya',
  ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h', ы: 'i',
};

function isCyrillicLetter(char: string | undefined): boolean {
  return char !== undefined && /[Ѐ-ӿ]/.test(char);
}

function isUpper(char: string | undefined): boolean {
  return char !== undefined && char !== char.toLowerCase() && char === char.toUpperCase();
}

function applyCase(latin: string, source: string, next: string | undefined): string {
  if (!isUpper(source) || latin.length === 0) return latin;
  // Whole word in caps (e.g. "ШАРҲ") → keep digraphs fully uppercase.
  if (isUpper(next)) return latin.toUpperCase();
  return latin.charAt(0).toUpperCase() + latin.slice(1);
}

export function cyrillicToLatin(input: string): string {
  let output = '';
  for (let index = 0; index < input.length; index += 1) {
    const char = input.charAt(index);
    const lower = char.toLowerCase();
    const prev = index > 0 ? input.charAt(index - 1).toLowerCase() : undefined;
    const next = index + 1 < input.length ? input.charAt(index + 1) : undefined;
    const atWordStart = !isCyrillicLetter(prev);

    let latin: string | undefined;
    if (lower === 'е') {
      latin = atWordStart || (prev !== undefined && (VOWELS.has(prev) || SIGNS.has(prev))) ? 'ye' : 'e';
    } else if (lower === 'ц') {
      latin = prev !== undefined && VOWELS.has(prev) ? 'ts' : 's';
    } else {
      latin = BASE[lower];
    }

    output += latin === undefined ? char : applyCase(latin, char, next);
  }
  return output;
}

export type Script = 'latin' | 'cyrillic';

export function toScript(cyrillicText: string, script: Script): string {
  return script === 'latin' ? cyrillicToLatin(cyrillicText) : cyrillicText;
}
