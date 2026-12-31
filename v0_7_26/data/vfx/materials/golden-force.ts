import type { VfxSprite } from '../../../types/vfx';
import { goldenForceSprite } from '../sprites/golden-force';

export const goldenForce: VfxSprite = {
  ...goldenForceSprite,
  name: 'battle-golden-palm-force',
  kind: 'sweep',
};
