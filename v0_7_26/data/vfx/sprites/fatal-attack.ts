import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/blossom/fatal/attack.png';

export const fatalAttackSprite: VfxSprite = {
  name: 'fatal-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.8413145539906103,
};
