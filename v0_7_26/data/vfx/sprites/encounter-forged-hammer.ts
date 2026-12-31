import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/encounter/forged-hammer.png';
export const forgedHammer: VfxSprite = {
  name: 'forged-hammer',
  image: image,
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
  content: { x: 66, y: 71, width: 447, height: 458 },
  pivot: { x: 288, y: 288 },
};
