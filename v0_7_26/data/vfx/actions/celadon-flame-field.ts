import { celadonJet } from '../materials/celadon-jet';
import type { VfxAction } from '../../../types/vfx';
import { celadonFlameAttackSprite } from '../sprites/celadon-flame-attack';
export const celadonFlameFieldVfx: VfxAction = {
  name: 'Celadon Flame field',
  lighting: { colour: '#7cffbd' },
  delivery: 'beam',
  material: celadonJet,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.3,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 1,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  impact: celadonFlameAttackSprite,
};
