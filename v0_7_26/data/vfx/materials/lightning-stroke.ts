import type { VfxSprite } from '../../../types/vfx';
import lightningAsset from '../../../assets/vfx/battle/cloud/animations/lightning.png';

export const lightningStroke: VfxSprite = {
  name: 'lightning-stroke',
  kind: 'ground',
  image: lightningAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  framesPerSecond: 11,
  clock: 'battle',
};
