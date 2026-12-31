import type { VfxSprite } from '../../../types/vfx';
import petalsAsset from '../../../assets/vfx/battle/blossom/animations/petals.png';

export const petalsSprite: VfxSprite = {
  name: 'petals',
  image: petalsAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
