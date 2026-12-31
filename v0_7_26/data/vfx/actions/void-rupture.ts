import { shadowFissure } from '../materials/shadow-fissure';
import type { VfxAction } from '../../../types/vfx';
import { voidburstSprite } from '../sprites/voidburst';

export const voidRuptureVfx: VfxAction = {
  name: 'Void Rupture',
  delivery: 'ground-chain',
  material: shadowFissure,
  charge: 0.1,
  travel: 0.28,
  hold: 0.2,
  duration: 0.95,
  count: 3,
  width: 0,
  strength: 0.5,
  size: { base: 48, perStrength: 12 },
  impactSize: { base: 38, perStrength: 20 },
  impact: voidburstSprite,
};
