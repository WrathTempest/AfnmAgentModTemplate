import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/shadow/attack.png';

export const shadowAttackSprite: VfxSprite = {
  name: 'shadow-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7083003952569169,
};
