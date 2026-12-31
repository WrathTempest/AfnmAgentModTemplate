import type { VfxAction } from '../../../types/vfx';
import { radiantAttackSprite } from '../sprites/radiant-attack';
import { starPrism } from '../materials/star-prism';
export const radiantBeamVfx: VfxAction = {
  name: 'Radiant Blossom beam',
  delivery: 'beam',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.52,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: {
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0,
  impact: radiantAttackSprite,
  material: starPrism,
};
