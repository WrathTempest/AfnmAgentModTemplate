import { stoneEruption } from '../materials/stone-eruption';
import type { VfxAction } from '../../../types/vfx';
import { mandibleHitSprite } from '../sprites/mandible-hit';

export const hollowbackBiteVfx: VfxAction = {
  name: 'Hollowback Bite',
  delivery: 'ground-chain',
  material: stoneEruption,
  charge: 0.1,
  travel: 0.28,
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
  size: 32,
  impactSize: 48,
  impact: mandibleHitSprite,
};
