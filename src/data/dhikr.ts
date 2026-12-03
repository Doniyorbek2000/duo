import type { DhikrPreset } from './types';

export const DHIKR_PRESETS: readonly DhikrPreset[] = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللَّهِ', transliteration: 'Subhanalloh', meaning: 'Alloh pokdir', target: 33, next: 'alhamdulillah' },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', meaning: 'Hamd Allohgadir', target: 33, next: 'allahuakbar' },
  { id: 'allahuakbar', arabic: 'اللَّهُ أَكْبَرُ', transliteration: 'Allohu akbar', meaning: "Alloh ulug'dir", target: 34 },
  { id: 'astagfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', transliteration: "Astag'firulloh", meaning: "Allohdan mag'firat so'rayman", target: 100 },
  { id: 'tahlil', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', transliteration: 'La ilaha illalloh', meaning: "Allohdan o'zga iloh yo'q", target: 100 },
  { id: 'salavat', arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', transliteration: "Allohumma solli 'ala Muhammad", meaning: "Allohim, Muhammadga salovot yo'lla", target: 100 },
  { id: 'subhanallahi-vabihamdihi', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', transliteration: 'Subhanallohi va bihamdihi', meaning: 'Allohni hamd bilan poklab yod etaman', target: 100 },
  { id: 'hawqala', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', transliteration: 'La havla va la quvvata illa billah', meaning: 'Kuch-quvvat faqat Alloh bilandir', target: 33 },
  { id: 'hasbunallah', arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', transliteration: "Hasbunallohu va ni'mal vakil", meaning: 'Bizga Alloh kifoya va U eng yaxshi vakil', target: 33 },
  { id: 'erkin', arabic: 'ذِكْرُ اللَّهِ', transliteration: 'Erkin zikr', meaning: 'Istalgan zikr — maqsadni o\'zingiz belgilang', target: 0 },
];

export function getPreset(id: string): DhikrPreset {
  return DHIKR_PRESETS.find((preset) => preset.id === id) ?? (DHIKR_PRESETS[0] as DhikrPreset);
}
