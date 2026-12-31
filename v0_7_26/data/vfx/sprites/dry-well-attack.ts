import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/dry-well/attack.png';

export const dryWellAttackSprite: VfxSprite = {
  name: 'dry-well-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.8108597285067872,
};
