import type { VfxSprite } from '../../../types/vfx';
import fistPalmSlashAsset from '../../../assets/vfx/battle/fist/materials/fist-palm-slash.png';

export const goldCut: VfxSprite = {
  name: 'gold-cut',
  kind: 'sweep',
  image: fistPalmSlashAsset,
  columns: 1,
  rows: 1,
  frames: 1,
  framesPerSecond: 11,
  clock: 'battle',
};
