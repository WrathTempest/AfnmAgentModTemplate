import type { VfxAction } from '../../../types/vfx';
import { jadeConduit } from '../materials/jade-conduit';
import { jadeStrikeSprite } from '../sprites/jade-strike';

export const guidedCirculationVfx: VfxAction = {
  name: 'Guided Circulation',
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 12,
  strength: 0.5,
  size: 66,
  impactSize: 66,
  material: jadeConduit,
  impact: jadeStrikeSprite,
  formation: 0.08,
};
