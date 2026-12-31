import type { VfxAction } from '../../../types/vfx';
import { qiAttackSprite } from '../sprites/qi-attack';
import { qiLance } from '../materials/qi-lance';
export const qiBeamVfx: VfxAction = {
  name: 'Qi beam',
  lighting: { colour: '#c5eaff' },
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: 0.22,
  duration: 0.9,
  count: 1,
  width: {
    base: 7,
    perStrength: 5,
  },
  strength: 0.95,
  weight: 0.5,
  impactSize: { base: 36, perStrength: 16 },
  impact: qiAttackSprite,
  material: qiLance,
};
