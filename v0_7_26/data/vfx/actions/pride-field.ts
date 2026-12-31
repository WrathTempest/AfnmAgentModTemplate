import { goldPillar } from '../materials/gold-pillar';
import type { VfxAction } from '../../../types/vfx';
import { prideAttackSprite } from '../sprites/pride-attack';
export const prideFieldVfx: VfxAction = {
  name: 'Pride field',
  delivery: 'field',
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
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  material: goldPillar,
  impact: prideAttackSprite,
};
