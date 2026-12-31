import type { VfxAction } from '../../../types/vfx';
import { ivoryPetal } from '../materials/ivory-petal';
import { radiantAttackSprite } from '../sprites/radiant-attack';
export const radiantRainVfx: VfxAction = {
  name: 'Radiant Blossom rain',
  delivery: 'rain',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.9,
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
  strength: 0.5,
  impact: radiantAttackSprite,
  material: ivoryPetal,
};
