import type { ComponentType } from 'react';
import { BurdenScene } from './BurdenScene';
import { GardenScene } from './GardenScene';
import { HeartScene } from './HeartScene';
import { ScaleScene } from './ScaleScene';
import { TreeScene } from './TreeScene';
import type { SceneKind, SceneProps } from './types';

export const SCENES: Record<SceneKind, ComponentType<SceneProps>> = {
  garden: GardenScene,
  tree: TreeScene,
  heart: HeartScene,
  scale: ScaleScene,
  burden: BurdenScene,
};

/** Whether overlay text should be light or dark at a given progress. */
export function sceneTextTone(scene: SceneKind, progress: number): 'light' | 'dark' {
  if (scene === 'garden') return progress >= 0.62 ? 'dark' : 'light';
  return 'light';
}
