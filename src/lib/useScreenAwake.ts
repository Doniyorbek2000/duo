import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

/** Keeps the display on while the calling screen is focused (dhikr sessions). */
export function useScreenAwake(tag: string): void {
  useFocusEffect(
    useCallback(() => {
      activateKeepAwakeAsync(tag).catch((error: unknown) => console.warn('[duo] keep-awake unavailable', error));
      return () => {
        deactivateKeepAwake(tag).catch((error: unknown) => console.warn('[duo] keep-awake release failed', error));
      };
    }, [tag]),
  );
}
