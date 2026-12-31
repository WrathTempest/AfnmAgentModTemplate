import type { VfxAction } from '../../../types/vfx';
import { qiBolt } from '../materials/qi-bolt';
import { heavenWhiteSprite } from '../sprites/heaven-white';

export const whiteMantleVfx: VfxAction = {
  name: 'White Heaven bolts',
  lighting: { colour: '#fff0bf' },
  delivery: 'arc-volley',
  charge: 0.1,
  travel: 0.28,
  hold: 0.18,
  duration: 0.85,
  count: { base: 1, perStrength: 2 },
  width: 0,
  strength: 0.5,
  size: 42,
  impactSize: { base: 36, perStrength: 18 },
  material: qiBolt,
  impact: heavenWhiteSprite,
  formation: 0.08,
};
