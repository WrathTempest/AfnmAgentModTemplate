import type { VfxAction } from '../../../types/vfx';
import { lightningStroke } from '../materials/lightning-stroke';
import { stormburstSprite } from '../sprites/stormburst';

export const stormBreakVfx: VfxAction = {
  name: 'Storm Break',
  lighting: { colour: '#78caff' },
  delivery: 'ground-chain',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 6,
  width: 21.132331253245205,
  strength: 0.5,
  size: 88,
  impactSize: 88,
  material: lightningStroke,
  impact: stormburstSprite,
  formation: 0.14,
};
