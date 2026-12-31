import type { VfxSprite } from '../../../types/vfx';
import sunDiscAsset from '../../../assets/vfx/persistent/celestial/sun-disc.png';

export const sunDiscSprite: VfxSprite = {
  name: 'sun-disc',
  image: sunDiscAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
};
