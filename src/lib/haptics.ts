import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useAppStore } from '@/store/useAppStore';

function enabled(): boolean {
  return Platform.OS !== 'web' && useAppStore.getState().settings.haptics;
}

function swallow(promise: Promise<void>): void {
  promise.catch((error: unknown) => {
    if (__DEV__) console.warn('[duo] haptics unavailable', error);
  });
}

export const haptic = {
  tap(): void {
    if (enabled()) swallow(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  },
  medium(): void {
    if (enabled()) swallow(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  },
  selection(): void {
    if (enabled()) swallow(Haptics.selectionAsync());
  },
  success(): void {
    if (enabled()) swallow(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  },
  error(): void {
    if (enabled()) swallow(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
  },
};
