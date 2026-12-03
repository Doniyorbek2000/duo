import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/** A monotonically increasing seconds counter on the UI thread for ambient motion. */
export function useSceneClock(): SharedValue<number> {
  const clock = useSharedValue(0);
  useEffect(() => {
    clock.value = withRepeat(withTiming(600, { duration: 600_000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(clock);
  }, [clock]);
  return clock;
}

/** Smoothly follows the discrete journey progress. */
export function useSmoothProgress(progress: number): SharedValue<number> {
  const value = useSharedValue(progress);
  useEffect(() => {
    value.value = withTiming(progress, { duration: 850, easing: Easing.out(Easing.cubic) });
  }, [progress, value]);
  return value;
}

/** 0 → 1 pulse restarted on every tap. */
export function usePulse(pulseKey: number, duration = 650): SharedValue<number> {
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (pulseKey === 0) return;
    pulse.value = 0;
    pulse.value = withTiming(1, { duration, easing: Easing.out(Easing.quad) });
  }, [duration, pulse, pulseKey]);
  return pulse;
}
