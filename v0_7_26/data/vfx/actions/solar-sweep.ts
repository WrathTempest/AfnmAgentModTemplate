import type { VfxAction } from '../../../types/vfx';
import { goldCut } from '../materials/gold-cut';
import { heavenWhiteSprite } from '../sprites/heaven-white';

export const solarSweepVfx: VfxAction = {
  name: 'Solar pressure cut',
  lighting: { colour: '#ffd780' },
  delivery: 'sweep',
  material: goldCut,
  impact: heavenWhiteSprite,
  charge: 0.08,
  travel: 0.24,
  hold: 0.16,
  duration: 0.8,
  width: 0,
  count: 1,
  size: { base: 32, perStrength: 12 },
  impactSize: { base: 34, perStrength: 18 },
  strength: 0.45,
};
