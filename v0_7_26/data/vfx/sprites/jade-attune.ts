import type { VfxSprite } from '../../../types/vfx';
import jadeAttuneAsset from '../../../assets/vfx/battle/enlightenment/animations/jade-attune.png';

export const jadeAttuneSprite: VfxSprite = {
  name: 'jade-attune',
  image: jadeAttuneAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 106, y: 237 },
};
