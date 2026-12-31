import type { VfxSprite } from '../../../types/vfx';
import heavenWhiteAsset from '../../../assets/vfx/battle/celestial/animations/heaven-white.png';

export const heavenWhiteSprite: VfxSprite = {
  name: 'heaven-white',
  image: heavenWhiteAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 93.36, y: 192.84 },
};
