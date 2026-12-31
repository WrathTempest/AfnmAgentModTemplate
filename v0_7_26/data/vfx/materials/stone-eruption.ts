import type { VfxSprite } from '../../../types/vfx';
import stoneSlamAsset from '../../../assets/vfx/battle/native/animations/stone-slam.png';

export const stoneEruption: VfxSprite = {
  name: 'stone-eruption',
  kind: 'ground',
  image: stoneSlamAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  framesPerSecond: 11,
  clock: 'battle',
};
