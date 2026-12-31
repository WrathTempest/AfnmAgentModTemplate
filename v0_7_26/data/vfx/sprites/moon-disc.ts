import type { VfxSprite } from '../../../types/vfx';
import moonDiscAsset from '../../../assets/vfx/persistent/celestial/moon-disc.png';

export const moonDiscSprite: VfxSprite = {
  name: 'moon-disc',
  image: moonDiscAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
};
