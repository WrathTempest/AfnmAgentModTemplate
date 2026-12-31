import type { VfxSprite } from '../../../types/vfx';
import frostAsset from '../../../assets/vfx/battle/cloud/animations/frost.png';

export const frostSprite: VfxSprite = {
  name: 'frost',
  image: frostAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
