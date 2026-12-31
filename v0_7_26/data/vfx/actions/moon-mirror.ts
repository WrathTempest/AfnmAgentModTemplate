import type { VfxAction } from '../../../types/vfx';
import { moonDiscSprite } from '../sprites/moon-disc';
import { mistScythe } from '../materials/mist-scythe';

export const moonMirrorVfx: VfxAction = {
  name: 'Moon Mirror',
  delivery: 'support',
  impact: moonDiscSprite,
  charge: 0,
  travel: 0,
  hold: 0.2,
  duration: 0.65,
  width: 0,
  count: 1,
  size: 46,
  strength: 0.55,
};

export const moonMirrorCrescentVfx: VfxAction = {
  name: 'Moon Mirror Crescent',
  delivery: 'crescent',
  impact: mistScythe,
  charge: 0,
  travel: 0.28,
  hold: 0.1,
  duration: 0.65,
  width: 0,
  count: 1,
  size: 28,
  impactSize: 34,
  strength: 0.4,
};
