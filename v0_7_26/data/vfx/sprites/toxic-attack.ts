import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/blossom/toxic/attack.png';

export const toxicAttackSprite: VfxSprite = {
  name: 'toxic-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7791304347826087,
};
