import type { VfxSprite } from '../../../types/vfx';
import rotAsset from '../../../assets/vfx/battle/blossom/animations/rot.png';

export const rotSprite: VfxSprite = {
  name: 'rot',
  image: rotAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
