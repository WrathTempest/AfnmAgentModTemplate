import type { VfxAction } from '../../../types/vfx';
import { goldCut } from '../materials/gold-cut';
import { steelSprite } from '../sprites/steel';

export const swordSweepVfx: VfxAction = {
  name: 'Sword Sweep',
  delivery: 'sweep',
  material: goldCut,
  impact: steelSprite,
  charge: 0.05,
  travel: 0.15,
  hold: 0.2,
  duration: 0.6,
  count: 1,
  width: 12,
  size: 56,
  impactSize: 32,
};
