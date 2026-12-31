import type { VfxAction } from '../../../types/vfx';
import { bloodBlade } from '../materials/blood-blade';
import { bloodStream } from '../materials/blood-stream';
import { bloodrendSprite } from '../sprites/bloodrend';

export const redHarvestVfx: VfxAction = {
  name: 'Red Harvest',
  delivery: 'drain',
  purpose: 'leech',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 21.132331253245205,
  strength: 0.5,
  size: 84,
  impactSize: 84,
  material: bloodBlade,
  trail: bloodStream,
  impact: bloodrendSprite,
  formation: 0.14,
};
