import type { VfxAction } from '../../../types/vfx';
import { goldPillar } from '../materials/gold-pillar';
import { goldburstSprite } from '../sprites/goldburst';

export const mountainBreakingFistVfx: VfxAction = {
  name: 'Mountain-breaking Fist',
  delivery: 'ground-chain',
  charge: 0.1,
  travel: 0.16,
  hold: 0.65,
  duration: 1.85,
  count: 6,
  width: 22.13309714925922,
  strength: 0.5,
  size: 89,
  impactSize: 89,
  material: goldPillar,
  impact: goldburstSprite,
  formation: 0.14,
};
