import type { VfxAction } from '../../../types/vfx';
import { frostDart } from '../materials/frost-dart';
import { frostSprite } from '../sprites/frost';

export const gatheringFrostVfx: VfxAction = {
  name: 'Gathering Frost',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.32,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 13.184420722266088,
  strength: 0.5,
  size: 25,
  impactSize: 25,
  material: frostDart,
  impact: frostSprite,
  formation: 0.08,
};
