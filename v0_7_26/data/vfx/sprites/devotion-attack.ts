import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/neutral/devotion/attack.png';

export const devotionAttackSprite: VfxSprite = {
  name: 'devotion-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7255060728744939,
};
