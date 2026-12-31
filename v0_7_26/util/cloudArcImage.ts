import { frostEruption } from '../data/vfx/materials/frost-eruption';
import type { OverlayCombatImage, ArcCombatImage } from '../types/buff';

export const creepingFrostOverlay: OverlayCombatImage = {
  position: 'overlay',
  onOpponent: true,
  effect: 'creepingFrost',
  image: frostEruption.image,
};

export function cloudArcImage(
  effect: NonNullable<ArcCombatImage['effect']>,
  image: string,
): ArcCombatImage {
  return {
    position: 'arc',
    image,
    effect,
    showSingleInstance: true,
    baseScale: 0.85,
    stacksScale: 0.0125,
    maxScale: 1.4,
  };
}
