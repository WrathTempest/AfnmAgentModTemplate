import { stoneEruption } from '../materials/stone-eruption';
import type { VfxAction } from '../../../types/vfx';
import { clawRakeSprite } from '../sprites/claw-rake';

export const latticePounceVfx: VfxAction = {
  name: 'Lattice Pounce',
  delivery: 'ground-chain',
  material: stoneEruption,
  charge: 0.1,
  travel: 0.22,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 36,
  impactSize: 72,
  impact: clawRakeSprite,
};
