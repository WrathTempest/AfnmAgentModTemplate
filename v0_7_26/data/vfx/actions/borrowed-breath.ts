import type { VfxAction } from '../../../types/vfx';
import { bloodBlade } from '../materials/blood-blade';
import { bloodStream } from '../materials/blood-stream';
import { bloodSprite } from '../sprites/blood';

export const borrowedBreathVfx: VfxAction = {
  name: 'Borrowed Breath',
  delivery: 'drain',
  purpose: 'leech',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 18.166997383503002,
  strength: 0.5,
  size: 30,
  impactSize: 30,
  material: bloodBlade,
  trail: bloodStream,
  impact: bloodSprite,
  formation: 0.14,
};
