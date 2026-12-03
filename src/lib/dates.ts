/** Local-date helpers for daily statistics and streaks. */

export function dayKey(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function previousDayKey(key: string): string {
  const [year, month, day] = key.split('-').map(Number) as [number, number, number];
  return dayKey(new Date(year, month - 1, day - 1));
}

/**
 * Consecutive active days ending today (or yesterday, so a streak is not
 * shown as broken before the user had a chance to practise today).
 */
export function computeStreak(daily: Readonly<Record<string, number>>, today: Date = new Date()): number {
  let cursor = dayKey(today);
  if (!daily[cursor]) cursor = previousDayKey(cursor);
  let streak = 0;
  while ((daily[cursor] ?? 0) > 0) {
    streak += 1;
    cursor = previousDayKey(cursor);
  }
  return streak;
}

/** Deterministic index for "of the day" content. */
export function dayOfYearIndex(date: Date, modulo: number): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const day = Math.floor(diff / 86_400_000);
  return ((day % modulo) + modulo) % modulo;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Trims old daily entries so persisted state stays small. */
export function pruneDaily(daily: Record<string, number>, keepDays = 400): Record<string, number> {
  const keys = Object.keys(daily).sort();
  if (keys.length <= keepDays) return daily;
  const kept: Record<string, number> = {};
  for (const key of keys.slice(keys.length - keepDays)) kept[key] = daily[key] ?? 0;
  return kept;
}
