import type { VfxAction } from '../../../types/vfx';
import { prismNeedle } from '../materials/prism-needle';
import { firmamentHitSprite } from '../sprites/firmament-hit';

export const firmamentRuptureVfx: VfxAction = {
  name: 'Firmament Rupture',
  delivery: 'rain',
  charge: 0.1,
  travel: 0.9,
  hold: 0.35,
  duration: 1.4,
  count: 3,
  width: 18.1323312532452,
  strength: 0.5,
  size: 93,
  impactSize: 93,
  material: prismNeedle,
  impact: firmamentHitSprite,
  formation: 0.08,
};
