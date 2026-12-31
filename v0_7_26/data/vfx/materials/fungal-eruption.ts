import type { VfxSprite } from '../../../types/vfx';
import rotAsset from '../../../assets/vfx/battle/blossom/animations/rot.png';

export const fungalEruption: VfxSprite = {
  name: 'fungal-eruption',
  kind: 'ground',
  image: rotAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  framesPerSecond: 11,
  clock: 'battle',
};
