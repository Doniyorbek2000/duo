import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DUAS, DUA_CATEGORIES } from '../../src/data/duas.ts';
import { ISTIGHFAR } from '../../src/data/istighfar.ts';
import { DIVINE_NAMES } from '../../src/data/names.ts';
import { QUIZ_QUESTIONS, QUIZ_TOPICS, pickQuizRound, shuffle, shuffleOptions } from '../../src/data/quiz.ts';
import { DHIKR_PRESETS } from '../../src/data/dhikr.ts';
import { JOURNEYS, totalCount } from '../../src/data/journeys.ts';
import { JUZ_STARTS } from '../../src/data/juz.ts';
import { SURAHS } from '../../src/data/surahs.generated.ts';

const loadRows = (surah: number): [string, string][] =>
  JSON.parse(readFileSync(new URL(`../../src/data/quran/s${String(surah).padStart(3, '0')}.json`, import.meta.url), 'utf8'));

test('quran data is complete', () => {
  assert.equal(SURAHS.length, 114);
  let total = 0;
  for (const surah of SURAHS) {
    const rows = loadRows(surah.number);
    assert.equal(rows.length, surah.ayahCount, `surah ${surah.number}`);
    for (const [arabic, translation] of rows) {
      assert.ok(arabic.length > 0 && translation.length > 0);
      assert.doesNotMatch(translation, /[A-Za-z]/, `latin letters in ${surah.number}`);
    }
    total += rows.length;
  }
  assert.equal(total, 6236);
});

test('duas are well-formed and unique', () => {
  const ids = new Set<string>();
  const categories = new Set(DUA_CATEGORIES.map((c) => c.id));
  for (const dua of DUAS) {
    assert.ok(!ids.has(dua.id), `duplicate id ${dua.id}`);
    ids.add(dua.id);
    assert.ok(categories.has(dua.category), `unknown category ${dua.category}`);
    assert.ok(Boolean(dua.arabic) !== Boolean(dua.quran), `${dua.id} needs exactly one of arabic/quran`);
    assert.ok(dua.meaning.length > 5 && dua.transliteration.length > 3 && dua.source.length > 2);
    assert.doesNotMatch(dua.meaning + dua.transliteration, /[Ѐ-ӿ]/, `cyrillic in ${dua.id}`);
    if (dua.quran) {
      const rows = loadRows(dua.quran.surah);
      assert.ok((dua.quran.to ?? dua.quran.from) <= rows.length, `${dua.id} ref out of range`);
    }
  }
  for (const category of DUA_CATEGORIES) {
    assert.ok(DUAS.some((d) => d.category === category.id), `empty category ${category.id}`);
  }
});

test('names, istighfar, presets, quiz', () => {
  assert.equal(DIVINE_NAMES.length, 99);
  DIVINE_NAMES.forEach((name, index) => assert.equal(name.number, index + 1));
  assert.ok(ISTIGHFAR.every((i) => i.target > 0));
  assert.equal(new Set(ISTIGHFAR.map((i) => i.id)).size, ISTIGHFAR.length);
  const presetIds = new Set(DHIKR_PRESETS.map((p) => p.id));
  for (const preset of DHIKR_PRESETS) if (preset.next) assert.ok(presetIds.has(preset.next));
  assert.equal(new Set(QUIZ_QUESTIONS.map((q) => q.id)).size, QUIZ_QUESTIONS.length);
  for (const q of QUIZ_QUESTIONS) assert.equal(new Set(q.options).size, 3, q.id);
  assert.equal(pickQuizRound(10).length, 10);
  let seed = 1;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const shuffled = shuffle([1, 2, 3, 4, 5], rng);
  assert.deepEqual([...shuffled].sort(), [1, 2, 3, 4, 5]);
});

test('quiz option shuffling keeps the correct answer', () => {
  let seed = 7;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const question of QUIZ_QUESTIONS) {
    const mixed = shuffleOptions(question, rng);
    assert.equal(mixed.options[mixed.answer], question.options[question.answer], question.id);
    assert.deepEqual([...mixed.options].sort(), [...question.options].sort());
  }
  for (const topic of QUIZ_TOPICS) {
    const round = pickQuizRound(5, rng, topic.id);
    assert.ok(round.length >= 5, topic.id);
    assert.ok(round.every((question) => question.topic === topic.id));
  }
});

test('dhikr journeys are well formed', () => {
  const kinds = new Set(['garden', 'tree', 'heart', 'scale', 'burden']);
  assert.equal(new Set(JOURNEYS.map((journey) => journey.id)).size, JOURNEYS.length);
  for (const journey of JOURNEYS) {
    assert.ok(kinds.has(journey.scene), journey.id);
    assert.ok(journey.phases.length > 0, journey.id);
    assert.ok(totalCount(journey) > 0, journey.id);
    assert.ok(journey.intro.source.length > 0 && journey.outro.text.length > 0, journey.id);
    for (const phase of journey.phases) {
      assert.ok(Number.isInteger(phase.count) && phase.count > 0, `${journey.id}:${phase.label}`);
      assert.match(phase.arabic, /[\u0600-\u06FF]/);
      assert.doesNotMatch(phase.transliteration, /[\u0400-\u04FF]/);
    }
  }
  const burden = JOURNEYS.find((journey) => journey.id === 'gunoh-yuki');
  assert.equal(burden && totalCount(burden), 100);
});

test('juz starts are ordered and inside their surahs', () => {
    assert.equal(JUZ_STARTS.length, 30);
  let previous = 0;
  for (const start of JUZ_STARTS) {
    const surah = SURAHS[start.surah - 1];
    assert.ok(surah && start.ayah >= 1 && start.ayah <= surah.ayahCount, `juz ${start.juz}`);
    const position = start.surah * 1000 + start.ayah;
    assert.ok(position > previous, `juz ${start.juz} order`);
    previous = position;
  }
});
