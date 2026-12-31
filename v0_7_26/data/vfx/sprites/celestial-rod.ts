import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/signatures/celestial-rod.png';

export const celestialRodSprite: VfxSprite = {
  name: 'celestial-rod',
  image,
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
  content: { x: 206, y: 27, width: 100, height: 454 },
  orientation: -Math.PI / 2,
};
