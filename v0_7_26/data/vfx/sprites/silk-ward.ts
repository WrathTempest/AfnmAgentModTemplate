import type { VfxSprite } from '../../../types/vfx';
import silkWardAsset from '../../../assets/vfx/battle/fate/animations/silk-ward.png';

export const silkWardSprite: VfxSprite = {
  name: 'silk-ward',
  image: silkWardAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
