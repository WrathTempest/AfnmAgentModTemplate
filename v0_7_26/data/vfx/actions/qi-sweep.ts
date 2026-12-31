import type { VfxAction } from '../../../types/vfx';
import { qiAttackSprite } from '../sprites/qi-attack';
import { qiBolt } from '../materials/qi-bolt';
export const qiSweepVfx: VfxAction = {
  name: 'Qi volley',
  delivery: 'arc-volley',
  material: qiBolt,
  charge: 0.06,
  travel: 0.24,
  hold: 0.23,
  duration: 0.7,
  count: 3,
  width: 0,
  impactSize: { base: 36, perStrength: 12 },
  strength: 0.5,
  impact: qiAttackSprite,
};
