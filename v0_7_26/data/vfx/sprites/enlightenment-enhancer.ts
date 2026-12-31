import type { VfxSprite } from '../../../types/vfx';
import enlightenmentEnhancerAsset from '../../../assets/vfx/battle/enlightenment/identity/enlightenment-enhancer.png';

export const enlightenmentEnhancerSprite: VfxSprite = {
  name: 'enlightenment-enhancer',
  image: enlightenmentEnhancerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
