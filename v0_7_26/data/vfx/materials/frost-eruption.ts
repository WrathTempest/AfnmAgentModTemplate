import type { VfxSprite } from '../../../types/vfx';
import frostAsset from '../../../assets/vfx/battle/cloud/animations/frost.png';

export const frostEruption: VfxSprite = {
  name: 'frost-eruption',
  kind: 'ground',
  image: frostAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  framesPerSecond: 11,
  clock: 'battle',
};
