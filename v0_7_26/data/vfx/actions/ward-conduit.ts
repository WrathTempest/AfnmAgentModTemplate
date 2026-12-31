import type { VfxAction } from '../../../types/vfx';
import { qiLance } from '../materials/qi-lance';
import { machineHitSprite } from '../sprites/machine-hit';

export const wardConduitVfx: VfxAction = {
  name: 'Ward Conduit',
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
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 62,
  impactSize: 62,
  material: qiLance,
  impact: machineHitSprite,
};
