export interface Reciter {
  id: string;
  name: string;
  style: string;
  /** everyayah.com folder with per-ayah MP3s named SSSAAA.mp3 */
  folder: string;
}

export const RECITERS: readonly Reciter[] = [
  { id: 'alafasy', name: 'Mishari Rashid al-Afasy', style: 'Murattal', folder: 'Alafasy_128kbps' },
  { id: 'husary', name: 'Mahmud Xalil al-Husariy', style: 'Murattal', folder: 'Husary_128kbps' },
  { id: 'abdulbasit', name: 'Abdulbosit Abdussamad', style: 'Murattal', folder: 'Abdul_Basit_Murattal_192kbps' },
  { id: 'minshawi', name: 'Muhammad Siddiq al-Minshaviy', style: 'Murattal', folder: 'Minshawy_Murattal_128kbps' },
  { id: 'sudais', name: 'Abdurrahmon as-Sudays', style: 'Murattal', folder: 'Abdurrahmaan_As-Sudais_192kbps' },
];

export function getReciter(id: string): Reciter {
  return RECITERS.find((reciter) => reciter.id === id) ?? (RECITERS[0] as Reciter);
}

export function ayahAudioUrl(reciter: Reciter, surah: number, ayah: number): string {
  const file = `${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`;
  return `https://everyayah.com/data/${reciter.folder}/${file}`;
}
