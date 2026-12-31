import type { VfxAction } from '../../../types/vfx';
import { soulAttackSprite } from '../sprites/soul-attack';
import { soulConduit } from '../materials/soul-conduit';
import { soulWisp } from '../materials/soul-wisp';
export const soulDrainVfx: VfxAction = {
  name: 'Soul drain',
  delivery: 'drain',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.52,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: {
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  impact: soulAttackSprite,
  material: soulWisp,
  trail: soulConduit,
  purpose: 'leech',
};
