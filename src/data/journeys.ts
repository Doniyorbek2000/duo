import type { SceneKind } from '@/components/scenes/types';
import { getIstighfar } from './istighfar';

export interface JourneyPhase {
  label: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  count: number;
}

export interface JourneyQuote {
  text: string;
  source: string;
}

export interface Journey {
  id: string;
  title: string;
  subtitle: string;
  scene: SceneKind;
  variant?: string;
  icon: string;
  gradient: readonly [string, string, string];
  phases: readonly JourneyPhase[];
  intro: JourneyQuote;
  outro: JourneyQuote;
}

const SUBHANALLAH = { arabic: 'سُبْحَانَ اللَّهِ', transliteration: 'Subhanalloh', meaning: 'Alloh pokdir' };
const ALHAMDULILLAH = { arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', meaning: 'Hamd Allohgadir' };
const ALLAHUAKBAR = { arabic: 'اللَّهُ أَكْبَرُ', transliteration: 'Allohu akbar', meaning: "Alloh ulug'dir" };
const TAHLIL = { arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', transliteration: 'La ilaha illalloh', meaning: "Allohdan o'zga iloh yo'q" };

export const JOURNEYS: readonly Journey[] = [
  {
    id: 'olovdan-bogga',
    title: "Olovdan bog'ga",
    subtitle: "Do'zaxdan panoh so'rab, jannat bog'ini o'stiring",
    scene: 'garden',
    icon: 'flame',
    gradient: ['#6B1E0E', '#A8461C', '#1E6B50'],
    phases: [
      {
        label: 'Panoh',
        arabic: 'اللَّهُمَّ أَجِرْنِي مِنَ النَّارِ',
        transliteration: 'Allohumma ajirni minan-nar',
        meaning: "Allohim, meni do'zaxdan himoya qil",
        count: 7,
      },
    ],
    intro: {
      text: "«Shom namozini o'qib bo'lgach, hech kim bilan gaplashmasdan yetti marta «Allohumma ajirni minan-nar» degin. Agar o'sha kechasi vafot etsang, do'zaxdan xalos bo'lasan».",
      source: 'Abu Dovud, 5079',
    },
    outro: { text: "Alloh sizni va yaqinlaringizni do'zax olovidan himoya qilsin, jannat bog'larini nasib etsin.", source: 'Omin' },
  },
  {
    id: 'gunoh-yuki',
    title: "Gunoh yuki",
    subtitle: 'Namozdan keyingi tasbehlar yelkangizdagi yukni yengillatadi',
    scene: 'burden',
    icon: 'barbell',
    gradient: ['#3A2814', '#165A40', '#1C3E66'],
    phases: [
      { label: 'Tasbeh', ...SUBHANALLAH, count: 33 },
      { label: 'Tahmid', ...ALHAMDULILLAH, count: 33 },
      { label: 'Takbir', ...ALLAHUAKBAR, count: 33 },
      {
        label: 'Tahlil',
        arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
        transliteration: "La ilaha illallohu vahdahu la sharika lah, lahul mulku va lahul hamdu va huva 'ala kulli shay'in qodir",
        meaning: "Allohdan o'zga iloh yo'q, U yagona, sherigi yo'q. Mulk ham, hamd ham Uniki. U har narsaga qodir",
        count: 1,
      },
    ],
    intro: {
      text: "«Kim har namozdan keyin 33 marta Subhanalloh, 33 marta Alhamdulillah, 33 marta Allohu akbar deb, yuzinchisini tavhid kalimasi bilan to'ldirsa, uning xatolari dengiz ko'pigicha bo'lsa ham kechiriladi».",
      source: 'Muslim, 597',
    },
    outro: { text: 'Xatolari dengiz ko\'pigicha bo\'lsa ham kechiriladi. Yelkangiz yengil, qalbingiz nurli bo\'lsin!', source: 'Muslim, 597' },
  },
  {
    id: 'daraxt',
    title: "To'kilgan barglar",
    subtitle: "To'rt kalima gunohlarni quruq barglardek to'kadi",
    scene: 'tree',
    icon: 'leaf',
    gradient: ['#3A322A', '#4E6B2E', '#7CC25A'],
    phases: [
      { label: 'Tasbeh', ...SUBHANALLAH, count: 25 },
      { label: 'Tahmid', ...ALHAMDULILLAH, count: 25 },
      { label: 'Tahlil', ...TAHLIL, count: 25 },
      { label: 'Takbir', ...ALLAHUAKBAR, count: 25 },
    ],
    intro: {
      text: "Payg'ambarimiz (s.a.v.) barglari qurigan bir daraxtni hassalari bilan urgan edilar, barglari to'kildi. So'ng dedilar: «Alhamdulillah, Subhanalloh, La ilaha illalloh va Allohu akbar bandaning gunohlarini xuddi shu daraxt barglari to'kilganidek to'kib yuboradi».",
      source: 'Termiziy, 3533',
    },
    outro: {
      text: "«Allohga eng suyukli so'zlar to'rttadir: Subhanalloh, Alhamdulillah, La ilaha illalloh va Allohu akbar. Qaysi biridan boshlasang ham zarari yo'q».",
      source: 'Muslim, 2137',
    },
  },
  {
    id: 'qalb-sayqali',
    title: 'Qalb sayqali',
    subtitle: "Istig'for qalbdagi qora dog'larni o'chiradi",
    scene: 'heart',
    variant: 'polish',
    icon: 'heart',
    gradient: ['#1D1915', '#5A1E18', '#C9392C'],
    phases: [{ label: "Istig'for", arabic: 'أَسْتَغْفِرُ اللَّهَ', transliteration: "Astag'firulloh", meaning: "Allohdan mag'firat so'rayman", count: 33 }],
    intro: {
      text: "«Mo'min gunoh qilsa, qalbida bir qora nuqta paydo bo'ladi. Agar u tavba qilib, gunohdan to'xtab, istig'for aytsa, qalbi sayqal topadi».",
      source: 'Termiziy, 3334; Ibn Moja, 4244',
    },
    outro: { text: "«Ey odamlar, Allohga tavba qilinglar. Men Unga har kuni yuz marta tavba qilaman».", source: 'Muslim, 2702' },
  },
  {
    id: 'qalb-bogi',
    title: "Qalb bog'i",
    subtitle: "Toshdek qotgan qalb zikr bilan gullaydi",
    scene: 'heart',
    variant: 'bloom',
    icon: 'flower',
    gradient: ['#252B25', '#4E7F2D', '#F4A9BD'],
    phases: [
      {
        label: 'Tasbeh',
        arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
        transliteration: 'Subhanallohi va bihamdihi',
        meaning: 'Allohni hamd bilan poklab yod etaman',
        count: 33,
      },
    ],
    intro: {
      text: "«Ikki kalima borki, tilga yengil, tarozida og'ir va Rahmonga suyukli: Subhanallohi va bihamdihi, Subhanallohil 'azim».",
      source: 'Buxoriy, 6682; Muslim, 2694',
    },
    outro: { text: "«Robbini zikr qiladigan bilan zikr qilmaydiganning misoli tirik bilan o'likning misolidir».", source: 'Buxoriy, 6407' },
  },
  {
    id: 'mezon',
    title: 'Tarozi',
    subtitle: "Allohning ismidan og'irroq narsa yo'q",
    scene: 'scale',
    icon: 'scale',
    gradient: ['#120C08', '#3A2618', '#E2B24C'],
    phases: [
      { label: 'Tahlil', ...TAHLIL, count: 33 },
      { label: 'Takbir', ...ALLAHUAKBAR, count: 33 },
      {
        label: 'Salovat',
        arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
        transliteration: "Allohumma solli 'ala Muhammad",
        meaning: "Allohim, Muhammadga salovot yo'lla",
        count: 33,
      },
    ],
    intro: {
      text: "Qiyomat kuni bir kishining to'qson to'qqiz daftar gunohi tarozining bir pallasiga, «La ilaha illalloh» yozilgan bir varaqcha esa ikkinchisiga qo'yiladi. Daftarlar yengil kelib, varaqcha og'ir keladi. Allohning ismidan og'irroq hech narsa yo'q.",
      source: 'Termiziy, 2639',
    },
    outro: { text: "«Kim menga bir marta salovot aytsa, Alloh unga o'n marta rahmat yo'llaydi».", source: 'Muslim, 408' },
  },
];

export function getJourney(id: string): Journey | undefined {
  return JOURNEYS.find((journey) => journey.id === id);
}

/** Istig'for formulas become single-phase journeys (garden scene, heart for plain istig'for). */
export function journeyForIstighfar(formulaId: string): Journey | undefined {
  const formula = getIstighfar(formulaId);
  if (!formula) return undefined;
  const heart = formula.id === 'astagfirulloh' || formula.id === 'tub-alayya';
  return {
    id: `istighfar-${formula.id}`,
    title: formula.title,
    subtitle: formula.meaning,
    scene: heart ? 'heart' : 'garden',
    variant: heart ? 'polish' : undefined,
    icon: 'water',
    gradient: ['#6B1E0E', '#A8461C', '#1E6B50'],
    phases: [
      {
        label: "Istig'for",
        arabic: formula.arabic,
        transliteration: formula.transliteration,
        meaning: formula.meaning,
        count: formula.target,
      },
    ],
    intro: { text: formula.virtue, source: formula.source },
    outro: { text: "Alloh istig'foringizni qabul qilsin va gunohlaringizni kechirsin.", source: formula.source },
  };
}

export function totalCount(journey: Journey): number {
  return journey.phases.reduce((sum, phase) => sum + phase.count, 0);
}
