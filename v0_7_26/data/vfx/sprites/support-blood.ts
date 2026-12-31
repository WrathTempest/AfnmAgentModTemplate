import type { VfxSprite } from '../../../types/vfx';
import supportBloodAsset from '../../../assets/vfx/battle/blood/support/support-blood.png';

export const supportBloodSprite: VfxSprite = {
  name: 'support-blood',
  image: supportBloodAsset,
  kind: 'aura',
  columns: 6,
  rows: 1,
  frames: 6,
};
