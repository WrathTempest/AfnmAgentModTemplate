import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/pulse/attack.png';

export const pulseAttackSprite: VfxSprite = {
  name: 'pulse-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7196787148594377,
};
