import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/star-observers/attack.png';

export const starObserversAttackSprite: VfxSprite = {
  name: 'star-observers-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7027450980392156,
};
