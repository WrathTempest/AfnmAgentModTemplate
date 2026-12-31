import type { VfxSprite } from '../../../types/vfx';
import mirrorAsset from '../../../assets/vfx/battle/illusion/animations/mirror.png';

export const mirrorSprite: VfxSprite = {
  name: 'mirror',
  image: mirrorAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
