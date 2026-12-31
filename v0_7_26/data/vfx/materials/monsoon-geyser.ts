import type { VfxSprite } from '../../../types/vfx';
import monsoonGeyserAsset from '../../../assets/vfx/choreography/cloud/monsoon-geyser.png';

export const monsoonGeyser: VfxSprite = {
  name: 'monsoon-geyser',
  kind: 'ground',
  image: monsoonGeyserAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 82,
    y: 32,
    width: 165,
    height: 244,
  },
  pivot: {
    x: 160,
    y: 254.72,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
