export interface SceneProps {
  /** Overall journey progress, 0 → 1. */
  progress: number;
  /** Increments on every counted dhikr; scenes use it for per-tap effects. */
  pulseKey: number;
  /** Horizontal tap position in scene units (0..400). */
  tapX: number;
  /** Optional scene-specific look. */
  variant?: string;
}

export type SceneKind = 'garden' | 'tree' | 'heart' | 'scale' | 'burden';

/** Seeded PRNG so procedural art is identical on every render and device. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
