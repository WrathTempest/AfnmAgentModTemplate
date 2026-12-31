import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/sorrow/attack.png';

export const sorrowAttackSprite: VfxSprite = {
  name: 'sorrow-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7466666666666666,
};
