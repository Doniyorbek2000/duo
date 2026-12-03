import { getIstighfar } from './istighfar';
import type { Journey } from './journeys';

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
