import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/breath/attack.png';

export const breathAttackSprite: VfxSprite = {
  name: 'breath-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7999999999999999,
};
