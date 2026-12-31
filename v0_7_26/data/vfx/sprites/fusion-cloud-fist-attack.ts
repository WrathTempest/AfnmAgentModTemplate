import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/hybrid/fusion-cloud-fist/attack.png';

export const fusionCloudFistAttackSprite: VfxSprite = {
  name: 'fusion-cloud-fist-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7,
};
