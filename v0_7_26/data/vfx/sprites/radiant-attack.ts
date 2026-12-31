import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/blossom/radiant/attack.png';

export const radiantAttackSprite: VfxSprite = {
  name: 'radiant-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7344262295081967,
};
