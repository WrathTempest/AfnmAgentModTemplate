import type { VfxAction } from '../../../types/vfx';
import { goldCut } from '../materials/gold-cut';
import { goldburstSprite } from '../sprites/goldburst';

export const goldenInstructionVfx: VfxAction = {
  name: 'Golden Instruction',
  delivery: 'sweep',
  charge: 0.1,
  travel: 0.16,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 12.948317332742478,
  strength: 0.5,
  size: 62,
  impactSize: 62,
  material: goldCut,
  impact: goldburstSprite,
  formation: 0.08,
};
