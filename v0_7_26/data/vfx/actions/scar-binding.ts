import { bloodStream } from '../materials/blood-stream';
import type { VfxAction } from '../../../types/vfx';
import { scarAttackSprite } from '../sprites/scar-attack';
export const scarBindingVfx: VfxAction = {
  name: 'Scar binding',
  delivery: 'binding',
  material: bloodStream,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.32,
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
  impact: scarAttackSprite,
  purpose: 'control',
};
