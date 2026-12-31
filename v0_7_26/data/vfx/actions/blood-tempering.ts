import type { VfxAction } from '../../../types/vfx';
import { bloodStream } from '../materials/blood-stream';
import { bloodrendSprite } from '../sprites/bloodrend';

export const bloodTemperingVfx: VfxAction = {
  name: 'Blood Tempering',
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 13.184420722266088,
  strength: 0.5,
  size: 47,
  impactSize: 47,
  material: bloodStream,
  impact: bloodrendSprite,
  formation: 0.08,
};
