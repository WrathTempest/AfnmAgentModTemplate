import type { VfxSprite } from '../../../types/vfx';
import bloodStreamAsset from '../../../assets/vfx/battle/blood/trails/blood-stream.png';

export const bloodStream: VfxSprite = {
  name: 'blood-stream',
  kind: 'beam',
  image: bloodStreamAsset,
  columns: 1,
  rows: 1,
  frames: 1,
  framesPerSecond: 5.5,
  clock: 'real',
};
