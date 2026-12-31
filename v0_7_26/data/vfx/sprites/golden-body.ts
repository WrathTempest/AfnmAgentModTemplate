import type { VfxSprite } from '../../../types/vfx';
import goldenBodyAsset from '../../../assets/vfx/battle/fist/animations/golden-body.png';

export const goldenBodySprite: VfxSprite = {
  name: 'golden-body',
  image: goldenBodyAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
