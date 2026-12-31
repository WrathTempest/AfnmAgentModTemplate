import type { VfxAction } from '../../../types/vfx';
import { jadeConduit } from '../materials/jade-conduit';
import { jadecascadeSprite } from '../sprites/jadecascade';

export const inscribedRefutationVfx: VfxAction = {
  name: 'Inscribed Refutation',
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 18,
  strength: 0.5,
  size: 78,
  impactSize: 78,
  material: jadeConduit,
  impact: jadecascadeSprite,
  formation: 0.14,
};
