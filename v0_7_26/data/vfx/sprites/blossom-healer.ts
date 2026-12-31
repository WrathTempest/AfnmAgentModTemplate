import type { VfxSprite } from '../../../types/vfx';
import blossomHealerAsset from '../../../assets/vfx/battle/blossom/identity/blossom-healer.png';

export const blossomHealerSprite: VfxSprite = {
  name: 'blossom-healer',
  image: blossomHealerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
