import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/blossom/fragrant/attack.png';

export const fragrantAttackSprite: VfxSprite = {
  name: 'fragrant-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7529411764705882,
};
