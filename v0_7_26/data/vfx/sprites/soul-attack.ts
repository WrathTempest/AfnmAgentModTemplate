import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/soul/attack.png';

export const soulAttackSprite: VfxSprite = {
  name: 'soul-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7255060728744939,
};
