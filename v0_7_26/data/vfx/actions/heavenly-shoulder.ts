import type { VfxAction } from '../../../types/vfx';
import { goldCut } from '../materials/gold-cut';
import { goldburstSprite } from '../sprites/goldburst';

export const heavenlyShoulderVfx: VfxAction = {
  name: 'Heavenly Shoulder',
  delivery: 'sweep',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 21.34520696974781,
  strength: 0.5,
  size: 81,
  impactSize: 81,
  material: goldCut,
  impact: goldburstSprite,
  formation: 0.14,
};
