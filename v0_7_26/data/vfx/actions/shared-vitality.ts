import type { VfxAction } from '../../../types/vfx';
import { bloodStream } from '../materials/blood-stream';
import { bloodSprite } from '../sprites/blood';

export const sharedVitalityVfx: VfxAction = {
  name: 'Shared Vitality',
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: {
    base: 5,
    perStrength: 5,
  },
  width: 4,
  strength: 0.5,
  size: 25,
  impactSize: 25,
  material: bloodStream,
  impact: bloodSprite,
};
