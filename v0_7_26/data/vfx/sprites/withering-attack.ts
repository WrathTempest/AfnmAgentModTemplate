import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/blossom/withering/attack.png';

export const witheringAttackSprite: VfxSprite = {
  name: 'withering-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.9096446700507613,
};
