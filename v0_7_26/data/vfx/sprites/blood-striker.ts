import type { VfxSprite } from '../../../types/vfx';
import bloodStrikerAsset from '../../../assets/vfx/battle/blood/identity/blood-striker.png';

export const bloodStrikerSprite: VfxSprite = {
  name: 'blood-striker',
  image: bloodStrikerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
