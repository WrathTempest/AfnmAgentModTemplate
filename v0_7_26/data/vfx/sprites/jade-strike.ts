import type { VfxSprite } from '../../../types/vfx';
import jadeStrikeAsset from '../../../assets/vfx/battle/enlightenment/animations/jade-strike.png';

export const jadeStrikeSprite: VfxSprite = {
  name: 'jade-strike',
  image: jadeStrikeAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 99.36, y: 150.68 },
};
