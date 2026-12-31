import type { VfxAction } from '../../../types/vfx';
import { steelTrail } from '../materials/steel-trail';
import { inscriptionSprite } from '../sprites/inscription';

export const quicksilverCommandVfx: VfxAction = {
  name: 'Quicksilver Command',
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 18.5,
  strength: 0.5,
  size: 32,
  impactSize: 32,
  material: steelTrail,
  impact: inscriptionSprite,
  formation: 0.14,
};
