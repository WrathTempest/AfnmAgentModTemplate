import type { VfxSprite } from '../../../types/vfx';
import soulConduitAsset from '../../../assets/vfx/choreography/neutral/soul-conduit.png';

export const soulConduit: VfxSprite = {
  name: 'soul-conduit',
  kind: 'beam',
  image: soulConduitAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 57,
    y: 23,
    width: 696,
    height: 123,
  },
  pivot: {
    x: 400,
    y: 80,
  },
  framesPerSecond: 5.5,
  clock: 'real',
};
