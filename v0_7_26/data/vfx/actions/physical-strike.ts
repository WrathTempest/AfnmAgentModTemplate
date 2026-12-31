import { stoneEruption } from '../materials/stone-eruption';
import type { VfxAction } from '../../../types/vfx';
import { stoneSlamSprite } from '../sprites/stone-slam';

export const physicalStrikeVfx: VfxAction = {
  name: 'Physical Strike',
  delivery: 'ground-chain',
  material: stoneEruption,
  impact: stoneSlamSprite,
  charge: 0.1,
  travel: 0.25,
  hold: 0.2,
  duration: 0.75,
  width: 0,
  count: 4,
  size: 28,
  impactSize: { base: 32, perStrength: 16 },
};
