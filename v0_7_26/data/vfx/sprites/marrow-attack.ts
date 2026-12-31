import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/marrow/attack.png';

export const marrowAttackSprite: VfxSprite = {
  name: 'marrow-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 1.0603550295857989,
};
