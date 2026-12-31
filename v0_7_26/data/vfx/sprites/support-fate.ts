import type { VfxSprite } from '../../../types/vfx';
import supportFateAsset from '../../../assets/vfx/battle/fate/support/support-fate.png';

export const supportFateSprite: VfxSprite = {
  name: 'support-fate',
  image: supportFateAsset,
  kind: 'aura',
  columns: 6,
  rows: 1,
  frames: 6,
};
