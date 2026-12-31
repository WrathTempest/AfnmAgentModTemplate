import type { VfxSprite } from '../../../types/vfx';
import heavenBlackAsset from '../../../assets/vfx/battle/celestial/animations/heaven-black.png';

export const heavenBlackSprite: VfxSprite = {
  name: 'heaven-black',
  image: heavenBlackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 105.8, y: 171.04 },
};
