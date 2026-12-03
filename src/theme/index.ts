import { createContext, createElement, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useAppStore } from '@/store/useAppStore';

export interface Palette {
  mode: 'dark' | 'light';
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textFaint: string;
  gold: string;
  goldSoft: string;
  goldDeep: string;
  emerald: string;
  emeraldBright: string;
  emeraldSoft: string;
  danger: string;
  success: string;
  onGold: string;
  overlay: string;
  tabBar: string;
}

const dark: Palette = {
  mode: 'dark',
  background: '#0A1411',
  backgroundAlt: '#0F1D18',
  surface: '#13231D',
  surfaceRaised: '#1A2E27',
  border: 'rgba(217, 180, 90, 0.16)',
  borderStrong: 'rgba(217, 180, 90, 0.38)',
  text: '#F4EFE1',
  textMuted: '#AEBBB3',
  textFaint: '#6F8178',
  gold: '#D9B45A',
  goldSoft: '#EED9A0',
  goldDeep: '#A27E2E',
  emerald: '#1F7A5C',
  emeraldBright: '#35B387',
  emeraldSoft: 'rgba(53, 179, 135, 0.14)',
  danger: '#E2725B',
  success: '#4CC38A',
  onGold: '#1C1608',
  overlay: 'rgba(5, 10, 8, 0.72)',
  tabBar: '#0D1915',
};

const light: Palette = {
  mode: 'light',
  background: '#F6F1E6',
  backgroundAlt: '#EFE7D6',
  surface: '#FFFDF8',
  surfaceRaised: '#FFFFFF',
  border: 'rgba(120, 92, 30, 0.14)',
  borderStrong: 'rgba(120, 92, 30, 0.32)',
  text: '#16261F',
  textMuted: '#55665E',
  textFaint: '#8E9A93',
  gold: '#B08A2E',
  goldSoft: '#8A6A1E',
  goldDeep: '#7A5D18',
  emerald: '#1E6B50',
  emeraldBright: '#1E8A63',
  emeraldSoft: 'rgba(30, 107, 80, 0.10)',
  danger: '#C2503A',
  success: '#2E9E6A',
  onGold: '#FFFDF5',
  overlay: 'rgba(20, 28, 24, 0.55)',
  tabBar: '#FFFDF8',
};

export const FONTS = {
  uiRegular: 'Manrope_400Regular',
  uiMedium: 'Manrope_500Medium',
  uiSemiBold: 'Manrope_600SemiBold',
  uiBold: 'Manrope_700Bold',
  uiExtraBold: 'Manrope_800ExtraBold',
  display: 'PlayfairDisplay_700Bold',
  displayItalic: 'PlayfairDisplay_400Regular_Italic',
  quran: 'AmiriQuran_400Regular',
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
} as const;

export const RADIUS = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;
export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

const ForcedMode = createContext<Palette['mode'] | null>(null);

/** Forces a palette for an immersive subtree (e.g. always-dark dhikr screens). */
export function ForcePalette({ mode, children }: { mode: Palette['mode']; children: ReactNode }) {
  return createElement(ForcedMode.Provider, { value: mode }, children);
}

export function usePalette(): Palette {
  const forced = useContext(ForcedMode);
  const preference = useAppStore((state) => state.settings.theme);
  const system = useColorScheme();
  const preferred = preference === 'system' ? (system === 'light' ? 'light' : 'dark') : preference;
  return (forced ?? preferred) === 'light' ? light : dark;
}

export const PALETTES = { dark, light } as const;
