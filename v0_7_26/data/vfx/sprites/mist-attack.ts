import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/cloud/mist/attack.png';

export const mistAttackSprite: VfxSprite = {
  name: 'mist-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7791304347826087,
};
