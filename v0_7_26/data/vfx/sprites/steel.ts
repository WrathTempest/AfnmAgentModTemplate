import type { VfxSprite } from '../../../types/vfx';
import steelAsset from '../../../assets/vfx/battle/weapon/animations/steel.png';

export const steelSprite: VfxSprite = {
  name: 'steel',
  image: steelAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
