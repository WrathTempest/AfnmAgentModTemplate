import type { VfxSprite } from '../../../types/vfx';
import whiteMantleAsset from '../../../assets/vfx/battle/celestial/animations/white-mantle.png';

export const whiteMantleSprite: VfxSprite = {
  name: 'white-mantle',
  image: whiteMantleAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
