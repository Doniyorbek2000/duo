import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeToday, findCity, findNextPrayer, formatCityTime, PRAYER_ORDER, qiblaDirection } from '../../src/lib/prayer.ts';

test('computes plausible Tashkent prayer times', () => {
  const city = findCity('toshkent');
  const now = new Date(Date.UTC(2026, 11, 3, 5, 0)); // 10:00 Tashkent
  const day = computeToday(city, 'uzbekistan', now);
  const formatted = PRAYER_ORDER.map((key) => formatCityTime(day.times[key], city));
  console.log(formatted.join(' '));
  const minutes = (key: (typeof PRAYER_ORDER)[number]) => {
    const [h, m] = formatCityTime(day.times[key], city).split(':').map(Number) as [number, number];
    return h * 60 + m;
  };
  assert.ok(minutes('dhuhr') > 12 * 60 && minutes('dhuhr') < 12 * 60 + 40);
  assert.ok(minutes('maghrib') > 16 * 60 + 40 && minutes('maghrib') < 17 * 60 + 20);
  for (let i = 1; i < PRAYER_ORDER.length; i += 1) {
    assert.ok(minutes(PRAYER_ORDER[i]!) > minutes(PRAYER_ORDER[i - 1]!));
  }
  const next = findNextPrayer(city, 'uzbekistan', now);
  assert.equal(next.key, 'dhuhr');
  assert.equal(next.current, 'fajr');
  const late = findNextPrayer(city, 'uzbekistan', new Date(Date.UTC(2026, 11, 3, 18, 0)));
  assert.equal(late.key, 'fajr');
  assert.ok(late.at.getTime() > Date.UTC(2026, 11, 3, 18, 0));
  const qibla = qiblaDirection(city);
  assert.ok(qibla > 230 && qibla < 250, `qibla ${qibla}`);
});
