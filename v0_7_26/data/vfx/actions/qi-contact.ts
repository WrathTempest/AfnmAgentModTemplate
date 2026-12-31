import { qiBolt } from '../materials/qi-bolt';
import type { VfxAction } from '../../../types/vfx';
import { qiAttackSprite } from '../sprites/qi-attack';
export const qiContactVfx: VfxAction = {
  name: 'Qi bolt',
  delivery: 'arc-volley',
  material: qiBolt,
  charge: 0.06,
  travel: 0.24,
  hold: 0.16,
  duration: 0.7,
  count: 1,
  width: 0,
  strength: 0.2,
  impactSize: { base: 34, perStrength: 14 },
  impact: qiAttackSprite,
};
