import { goldPillar } from '../materials/gold-pillar';
import type { VfxAction } from '../../../types/vfx';
import { goldburstSprite } from '../sprites/goldburst';

export const meridianSealingPalmVfx: VfxAction = {
  name: 'Meridian-sealing Palm',
  delivery: 'ground-chain',
  material: goldPillar,
  charge: 0.1,
  travel: 0.36,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: 5,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 50,
  impactSize: 73,
  impact: goldburstSprite,
};
