import type { VfxAction } from '../../../types/vfx';
import { goldPillar } from '../materials/gold-pillar';
import { heavenWhiteSprite } from '../sprites/heaven-white';

export const solarEruptionVfx: VfxAction = {
  name: 'Solar eruptions',
  lighting: { colour: '#ffd780' },
  delivery: 'ground-chain',
  material: goldPillar,
  impact: heavenWhiteSprite,
  charge: 0.1,
  travel: 0.3,
  hold: 0.18,
  duration: 0.95,
  width: 0,
  count: 4,
  size: { base: 52, perStrength: 12 },
  impactSize: { base: 36, perStrength: 20 },
  strength: 0.75,
};
