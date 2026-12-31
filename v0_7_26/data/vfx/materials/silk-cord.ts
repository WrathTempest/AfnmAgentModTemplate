import type { VfxSprite } from '../../../types/vfx';
import fateSilkCordAsset from '../../../assets/vfx/battle/fate/materials/fate-silk-cord.png';

export const silkCord: VfxSprite = {
  name: 'silk-cord',
  kind: 'beam',
  image: fateSilkCordAsset,
  columns: 1,
  rows: 1,
  frames: 1,
  framesPerSecond: 5.5,
  clock: 'real',
};
