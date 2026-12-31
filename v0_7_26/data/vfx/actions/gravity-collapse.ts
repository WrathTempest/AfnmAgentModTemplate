import { shadowFissure } from '../materials/shadow-fissure';
import type { VfxAction } from '../../../types/vfx';
import { gravityPinchSprite } from '../sprites/gravity-pinch';

export const gravityCollapseVfx: VfxAction = {
  name: 'Gravity Collapse',
  delivery: 'ground-chain',
  material: shadowFissure,
  charge: 0.1,
  travel: 0.35,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: 4,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 44,
  impactSize: 89,
  impact: gravityPinchSprite,
};
