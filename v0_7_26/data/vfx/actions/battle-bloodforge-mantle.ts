import type { VfxAction } from '../../../types/vfx';
import { battleBloodforgeMantleSprite } from '../sprites/battle-bloodforge-mantle';

export const battleBloodforgeMantleVfx: VfxAction = {
  name: 'Bloodforge Mantle',
  delivery: 'support',
  impact: battleBloodforgeMantleSprite,
  charge: 0,
  travel: 0,
  hold: 0.95,
  duration: 1.1,
  count: 1,
  width: 8,
  size: 48,
};
