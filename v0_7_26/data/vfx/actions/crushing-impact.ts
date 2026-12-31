import type { VfxAction } from '../../../types/vfx';
import { stoneEruption } from '../materials/stone-eruption';
import { stoneSlamSprite } from '../sprites/stone-slam';

export const crushingImpactVfx: VfxAction = {
  name: 'Crushing Impact',
  delivery: 'ground-chain',
  charge: 0.1,
  travel: 0.16,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 17.68442072226609,
  strength: 0.5,
  size: 82,
  impactSize: 82,
  material: stoneEruption,
  impact: stoneSlamSprite,
  formation: 0.08,
};
