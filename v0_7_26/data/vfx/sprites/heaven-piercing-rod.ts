import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/signatures/heaven-piercing-rod.png';

export const heavenPiercingRodSprite: VfxSprite = {
  name: 'heaven-piercing-rod',
  image,
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
  content: { x: 214, y: 20, width: 84, height: 471 },
  orientation: -Math.PI / 2,
};
