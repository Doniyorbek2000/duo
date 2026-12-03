import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cyrillicToLatin } from '../../src/lib/translit.ts';
import { toHijri, formatHijri } from '../../src/lib/hijri.ts';
import { computeStreak, dayKey, formatDuration, pruneDaily } from '../../src/lib/dates.ts';

test('transliterates Uzbek Cyrillic to Latin', () => {
  assert.equal(cyrillicToLatin('Меҳрибон ва раҳмли Аллоҳнинг номи билан'), 'Mehribon va rahmli Allohning nomi bilan');
  assert.equal(cyrillicToLatin('Ер ва осмон'), 'Yer va osmon');
  assert.equal(cyrillicToLatin('Қуръон'), "Qur'on");
  assert.equal(cyrillicToLatin('Ўзбекистон ғалаба'), "O'zbekiston g'alaba");
  assert.equal(cyrillicToLatin('Шукр'), 'Shukr');
  assert.equal(cyrillicToLatin('ШАРҲ'), 'SHARH');
  assert.equal(cyrillicToLatin('оила еди'), 'oila yedi');
  assert.equal(cyrillicToLatin('цирк милиция'), 'sirk militsiya');
  assert.equal(cyrillicToLatin('«Ҳа» (изоҳ)!'), '«Ha» (izoh)!');
});

test('converts to Hijri (tabular)', () => {
  // 1 Ramadan 1447 ≈ 18-19 Feb 2026 (tabular may differ by one day)
  const ramadan = toHijri(new Date(2026, 1, 19));
  assert.equal(ramadan.year, 1447);
  assert.equal(ramadan.month, 9);
  assert.ok(ramadan.day >= 1 && ramadan.day <= 2);
  const muharram = toHijri(new Date(2026, 5, 17));
  assert.equal(muharram.year, 1448);
  assert.equal(muharram.month, 1);
  assert.match(formatHijri(toHijri(new Date(2026, 11, 3))), /1448 h\.$/);
  assert.equal(toHijri(new Date(2026, 1, 19), 1).day, ramadan.day + 1);
});

test('computes streaks', () => {
  const today = new Date(2026, 11, 3);
  const daily = { [dayKey(new Date(2026, 11, 1))]: 5, [dayKey(new Date(2026, 11, 2))]: 3 };
  assert.equal(computeStreak(daily, today), 2);
  assert.equal(computeStreak({ ...daily, [dayKey(today)]: 1 }, today), 3);
  assert.equal(computeStreak({ [dayKey(new Date(2026, 10, 20))]: 1 }, today), 0);
  // month boundary
  assert.equal(computeStreak({ '2026-11-30': 1, '2026-12-01': 1 }, new Date(2026, 11, 1)), 2);
});

test('formats durations and prunes history', () => {
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(3725), '1:02:05');
  const big: Record<string, number> = {};
  for (let i = 0; i < 10; i += 1) big[`2026-01-${String(i + 1).padStart(2, '0')}`] = i;
  const pruned = pruneDaily(big, 3);
  assert.deepEqual(Object.keys(pruned), ['2026-01-08', '2026-01-09', '2026-01-10']);
});
