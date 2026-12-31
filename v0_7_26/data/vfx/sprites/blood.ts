import type { VfxSprite } from '../../../types/vfx';
import bloodAsset from '../../../assets/vfx/battle/blood/animations/blood.png';

export const bloodSprite: VfxSprite = {
  name: 'blood',
  image: bloodAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
