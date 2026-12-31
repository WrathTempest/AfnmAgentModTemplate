import type { VfxAction } from '../../../types/vfx';
import { battleGatheringPalmSprite } from '../sprites/battle-gathering-palm';

export const battleGatheringPalmVfx: VfxAction = {
  name: 'Gathering Palm',
  delivery: 'impact',
  impact: battleGatheringPalmSprite,
  charge: 0,
  travel: 0,
  hold: 0.6,
  duration: 0.7,
  count: 1,
  width: 18,
  size: { base: 42, perStrength: 16 },
};
