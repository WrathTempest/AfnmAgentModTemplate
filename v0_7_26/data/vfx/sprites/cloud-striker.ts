import type { VfxSprite } from '../../../types/vfx';
import cloudStrikerAsset from '../../../assets/vfx/battle/cloud/identity/cloud-striker.png';

export const cloudStrikerSprite: VfxSprite = {
  name: 'cloud-striker',
  image: cloudStrikerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
