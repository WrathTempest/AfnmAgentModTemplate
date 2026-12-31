import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/signatures/animated/heaven-piercing-impact.png';

export const heavenPiercingImpact: VfxSprite = {
  name: 'heaven-piercing-impact',
  image,
  kind: 'burst',
  columns: 3,
  rows: 2,
  frames: 6,
  content: { x: 0, y: 0, width: 512, height: 512 },
  pivot: { x: 256, y: 256 },
};
