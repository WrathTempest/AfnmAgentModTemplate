import type { VfxSprite } from '../../../types/vfx';
import attackAsset from '../../../assets/vfx/expanded/hybrid/fusion-fist-weapon/attack.png';

export const fusionFistWeaponAttackSprite: VfxSprite = {
  name: 'fusion-fist-weapon-attack',
  image: attackAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  visualScale: 0.7,
};
