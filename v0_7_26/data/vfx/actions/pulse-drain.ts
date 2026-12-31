import type { VfxAction } from '../../../types/vfx';
import { pulseAttackSprite } from '../sprites/pulse-attack';
import { bloodBlade } from '../materials/blood-blade';
import { bloodStream } from '../materials/blood-stream';
export const pulseDrainVfx: VfxAction = {
  name: 'Pulse drain',
  delivery: 'drain',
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
  impact: pulseAttackSprite,
  material: bloodBlade,
  trail: bloodStream,
  purpose: 'leech',
};
