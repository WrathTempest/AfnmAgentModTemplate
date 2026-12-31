import type { VfxAction } from '../../../types/vfx';
import { devotionAttackSprite } from '../sprites/devotion-attack';
import { soulWisp } from '../materials/soul-wisp';
import { soulConduit } from '../materials/soul-conduit';
export const devotionDrainVfx: VfxAction = {
  name: 'Devotion drain',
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
  strength: 0,
  impact: devotionAttackSprite,
  material: soulWisp,
  trail: soulConduit,
  purpose: 'leech',
};
