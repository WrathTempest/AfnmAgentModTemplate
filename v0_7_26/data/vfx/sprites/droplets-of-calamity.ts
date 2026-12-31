import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/droplets-of-calamity-impact.png';

export const dropletsOfCalamitySprite: VfxSprite = {
  name: 'droplets-of-calamity-impact',
  image: imageAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 107, y: 142, width: 358, height: 262 },
  pivot: { x: 288, y: 288 },
};
