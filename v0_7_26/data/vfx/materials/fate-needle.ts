import type { VfxSprite } from '../../../types/vfx';
import fateWeavingNeedleAsset from '../../../assets/vfx/battle/fate/materials/fate-weaving-needle.png';

export const fateNeedle: VfxSprite = {
  name: 'fate-needle',
  kind: 'projectile',
  image: fateWeavingNeedleAsset,
  columns: 1,
  rows: 1,
  frames: 1,
  framesPerSecond: 11,
  clock: 'battle',
  movement: {
    acceleration: 0,
    power: 1,
    spread: 60,
    flutter: 0,
    flutterSpeed: 8,
    size: 30,
    sizePerStrength: 10,
    countMultiplier: 1,
    swayRotation: 0.18,
  },
};
