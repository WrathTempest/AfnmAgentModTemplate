import type { VfxSprite } from '../../../types/vfx';
import celestialProtectorAsset from '../../../assets/vfx/battle/celestial/identity/celestial-protector.png';

export const celestialProtectorSprite: VfxSprite = {
  name: 'celestial-protector',
  image: celestialProtectorAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
