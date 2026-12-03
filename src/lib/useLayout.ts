import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from 'react';
import { Dimensions, Platform, useWindowDimensions } from 'react-native';

/** Readable column width for text-heavy screens on tablets and landscape. */
export const CONTENT_MAX_WIDTH = 760;
const TABLET_MIN_SIDE = 600;

export function isTabletDevice(): boolean {
  const screen = Dimensions.get('screen');
  return Math.min(screen.width, screen.height) >= TABLET_MIN_SIDE;
}

export interface LayoutInfo {
  width: number;
  height: number;
  isTablet: boolean;
  isLandscape: boolean;
  /** Width actually available to centred content. */
  contentWidth: number;
}

export function useLayout(): LayoutInfo {
  const { width, height } = useWindowDimensions();
  const isTablet = Math.min(width, height) >= TABLET_MIN_SIDE;
  return { width, height, isTablet, isLandscape: width > height, contentWidth: Math.min(width, CONTENT_MAX_WIDTH) };
}

/** Phones stay in portrait; tablets and iPads rotate freely. */
export function useOrientationPolicy(): void {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const apply = isTabletDevice()
      ? ScreenOrientation.unlockAsync()
      : ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    apply.catch((error: unknown) => console.warn('[duo] orientation policy failed', error));
  }, []);
}
