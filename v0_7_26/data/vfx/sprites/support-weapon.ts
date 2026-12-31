import type { VfxSprite } from '../../../types/vfx';
import supportWeaponAsset from '../../../assets/vfx/battle/weapon/support/support-weapon.png';

export const supportWeaponSprite: VfxSprite = {
  name: 'support-weapon',
  image: supportWeaponAsset,
  kind: 'aura',
  columns: 6,
  rows: 1,
  frames: 6,
};
