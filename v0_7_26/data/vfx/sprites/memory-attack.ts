import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/memory/attack.png';

export const memoryAttackSprite: VfxSprite = {
  name: 'memory-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.740495867768595,
};
