import type { VfxAction } from '../../../types/vfx';
import { frostEruption } from '../materials/frost-eruption';
import { frostSprite } from '../sprites/frost';

export const frozenMeridianVfx: VfxAction = {
  name: 'Frozen Meridian',
  delivery: 'ground-chain',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 5,
  width: 17.05132357300687,
  strength: 0.5,
  size: 76,
  impactSize: 76,
  material: frostEruption,
  impact: frostSprite,
  formation: 0.14,
};
