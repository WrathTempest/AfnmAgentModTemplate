import type { VfxSprite } from '../../../types/vfx';
import fistStrikerAsset from '../../../assets/vfx/battle/fist/identity/fist-striker.png';

export const fistStrikerSprite: VfxSprite = {
  name: 'fist-striker',
  image: fistStrikerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
