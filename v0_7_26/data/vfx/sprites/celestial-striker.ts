import type { VfxSprite } from '../../../types/vfx';
import celestialStrikerAsset from '../../../assets/vfx/battle/celestial/identity/celestial-striker.png';

export const celestialStrikerSprite: VfxSprite = {
  name: 'celestial-striker',
  image: celestialStrikerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
