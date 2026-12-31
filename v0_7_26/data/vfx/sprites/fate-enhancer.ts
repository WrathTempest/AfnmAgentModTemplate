import type { VfxSprite } from '../../../types/vfx';
import fateEnhancerAsset from '../../../assets/vfx/battle/fate/identity/fate-enhancer.png';

export const fateEnhancerSprite: VfxSprite = {
  name: 'fate-enhancer',
  image: fateEnhancerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
