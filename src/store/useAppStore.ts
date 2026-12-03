import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dayKey, pruneDaily } from '@/lib/dates';
import type { PrayerKey, PrayerMethodId } from '@/lib/prayer';
import { DEFAULT_CITY_ID } from '@/lib/prayer';
import type { Script } from '@/lib/translit';

export type ThemePreference = 'system' | 'dark' | 'light';
export type BeadSkin = 'wood' | 'jade' | 'lapis' | 'pearl' | 'gold' | 'crystal' | 'oltu';
export type LocationMode = 'city' | 'gps';
export type NotifiedPrayer = Exclude<PrayerKey, 'sunrise'>;

export interface GpsLocation {
  latitude: number;
  longitude: number;
  label: string;
  /** Minutes east of UTC at the time the location was captured. */
  utcOffset: number;
  updatedAt: number;
}

export interface NotificationSettings {
  enabled: boolean;
  prayers: Record<NotifiedPrayer, boolean>;
  /** Remind this many minutes before the prayer time (0 = at the time). */
  leadMinutes: number;
  morningAdhkar: boolean;
  eveningAdhkar: boolean;
}

export interface Settings {
  script: Script;
  theme: ThemePreference;
  arabicScale: number; // 0.8 .. 1.6
  translationScale: number; // 0.85 .. 1.4
  showTranslation: boolean;
  showCommentary: boolean;
  reciterId: string;
  autoPlayNext: boolean;
  cityId: string;
  prayerMethod: PrayerMethodId;
  hijriOffset: number;
  haptics: boolean;
  beadSkin: BeadSkin;
  locationMode: LocationMode;
  gpsLocation: GpsLocation | null;
  notifications: NotificationSettings;
}

export interface AyahPointer {
  surah: number;
  ayah: number;
  at: number;
}

export interface TasbihSession {
  presetId: string;
  count: number;
  rounds: number;
  customTarget: number;
}

export interface Stats {
  totalDhikr: number;
  daily: Record<string, number>;
  journeysCompleted: number;
  journeyLog: Record<string, number>;
  namesCycles: number;
  quizPlayed: number;
  quizBest: number;
  ayahsListened: number;
}

interface AppState {
  hasHydrated: boolean;
  onboarded: boolean;
  settings: Settings;
  lastRead: AyahPointer | null;
  bookmarks: AyahPointer[];
  favoriteDuas: string[];
  tasbih: TasbihSession;
  stats: Stats;

  setHydrated: (value: boolean) => void;
  completeOnboarding: () => void;
  updateNotifications: (patch: Partial<NotificationSettings>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setLastRead: (surah: number, ayah: number) => void;
  toggleBookmark: (surah: number, ayah: number) => void;
  toggleFavoriteDua: (duaId: string) => void;
  recordDhikr: (amount?: number) => void;
  setTasbih: (patch: Partial<TasbihSession>) => void;
  completeJourney: (journeyId: string) => void;
  completeNamesCycle: () => void;
  recordQuiz: (score: number) => void;
  recordAyahListened: () => void;
  resetStats: () => void;
}

export const DEFAULT_SETTINGS: Settings = {
  script: 'latin',
  theme: 'dark',
  arabicScale: 1,
  translationScale: 1,
  showTranslation: true,
  showCommentary: true,
  reciterId: 'alafasy',
  autoPlayNext: true,
  cityId: DEFAULT_CITY_ID,
  prayerMethod: 'uzbekistan',
  hijriOffset: 0,
  haptics: true,
  beadSkin: 'jade',
  locationMode: 'city',
  gpsLocation: null,
  notifications: {
    enabled: false,
    prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    leadMinutes: 0,
    morningAdhkar: true,
    eveningAdhkar: true,
  },
};

const EMPTY_STATS: Stats = {
  totalDhikr: 0,
  daily: {},
  journeysCompleted: 0,
  journeyLog: {},
  namesCycles: 0,
  quizPlayed: 0,
  quizBest: 0,
  ayahsListened: 0,
};

const MAX_BOOKMARKS = 500;

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasHydrated: false,
      onboarded: false,
      settings: DEFAULT_SETTINGS,
      lastRead: null,
      bookmarks: [],
      favoriteDuas: [],
      tasbih: { presetId: 'subhanallah', count: 0, rounds: 0, customTarget: 33 },
      stats: EMPTY_STATS,

      setHydrated: (value) => set({ hasHydrated: value }),

      completeOnboarding: () => set({ onboarded: true }),

      updateNotifications: (patch) =>
        set((state) => ({
          settings: { ...state.settings, notifications: { ...state.settings.notifications, ...patch } },
        })),

      updateSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),

      setLastRead: (surah, ayah) => set({ lastRead: { surah, ayah, at: Date.now() } }),

      toggleBookmark: (surah, ayah) =>
        set((state) => {
          const exists = state.bookmarks.some((b) => b.surah === surah && b.ayah === ayah);
          if (exists) {
            return { bookmarks: state.bookmarks.filter((b) => !(b.surah === surah && b.ayah === ayah)) };
          }
          return { bookmarks: [{ surah, ayah, at: Date.now() }, ...state.bookmarks].slice(0, MAX_BOOKMARKS) };
        }),

      toggleFavoriteDua: (duaId) =>
        set((state) => ({
          favoriteDuas: state.favoriteDuas.includes(duaId)
            ? state.favoriteDuas.filter((id) => id !== duaId)
            : [duaId, ...state.favoriteDuas],
        })),

      recordDhikr: (amount = 1) =>
        set((state) => {
          const key = dayKey();
          const daily = { ...state.stats.daily, [key]: (state.stats.daily[key] ?? 0) + amount };
          return {
            stats: { ...state.stats, totalDhikr: state.stats.totalDhikr + amount, daily: pruneDaily(daily) },
          };
        }),

      setTasbih: (patch) => set((state) => ({ tasbih: { ...state.tasbih, ...patch } })),

      completeJourney: (journeyId) =>
        set((state) => ({
          stats: {
            ...state.stats,
            journeysCompleted: state.stats.journeysCompleted + 1,
            journeyLog: { ...state.stats.journeyLog, [journeyId]: (state.stats.journeyLog[journeyId] ?? 0) + 1 },
          },
        })),

      completeNamesCycle: () =>
        set((state) => ({ stats: { ...state.stats, namesCycles: state.stats.namesCycles + 1 } })),

      recordQuiz: (score) =>
        set((state) => ({
          stats: {
            ...state.stats,
            quizPlayed: state.stats.quizPlayed + 1,
            quizBest: Math.max(state.stats.quizBest, score),
          },
        })),

      recordAyahListened: () =>
        set((state) => ({ stats: { ...state.stats, ayahsListened: state.stats.ayahsListened + 1 } })),

      resetStats: () => set({ stats: EMPTY_STATS }),
    }),
    {
      name: 'duo-app-state',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        onboarded: state.onboarded,
        settings: state.settings,
        lastRead: state.lastRead,
        bookmarks: state.bookmarks,
        favoriteDuas: state.favoriteDuas,
        tasbih: state.tasbih,
        stats: state.stats,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<AppState>;
        const savedSettings: Partial<Settings> = saved.settings ?? {};
        const savedNotifications: Partial<NotificationSettings> = savedSettings.notifications ?? {};
        return {
          ...current,
          ...saved,
          settings: {
            ...DEFAULT_SETTINGS,
            ...savedSettings,
            notifications: {
              ...DEFAULT_SETTINGS.notifications,
              ...savedNotifications,
              prayers: { ...DEFAULT_SETTINGS.notifications.prayers, ...(savedNotifications.prayers ?? {}) },
            },
          },
          stats: { ...EMPTY_STATS, ...(saved.stats ?? {}) },
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.warn('[duo] failed to restore saved state', error);
        useAppStore.setState({ hasHydrated: true });
      },
    },
  ),
);

export function useTodayCount(): number {
  return useAppStore((state) => state.stats.daily[dayKey()] ?? 0);
}
