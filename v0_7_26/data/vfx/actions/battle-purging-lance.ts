import type { VfxAction } from '../../../types/vfx';
import { battlePurgingLanceSprite } from '../sprites/battle-purging-lance';

export const battlePurgingLanceVfx: VfxAction = {
  name: 'Purging Lance',
  delivery: 'impact',
  impact: battlePurgingLanceSprite,
  charge: 0,
  travel: 0,
  hold: 0.65,
  duration: 0.7,
  count: 1,
  width: 12,
  size: 68,
};
