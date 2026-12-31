import type { VfxAction } from '../../../types/vfx';
import { celadonFlameAttackSprite } from '../sprites/celadon-flame-attack';
import { celadonJet } from '../materials/celadon-jet';
export const celadonFlameSprayVfx: VfxAction = {
  name: 'Celadon Flame spray',
  lighting: { colour: '#7cffbd' },
  delivery: 'spray',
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
    base: 16,
    perStrength: 14,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.3333333333333333,
  impact: celadonFlameAttackSprite,
  material: celadonJet,
};
