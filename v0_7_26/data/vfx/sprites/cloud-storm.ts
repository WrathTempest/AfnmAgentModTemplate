import type { VfxSprite } from '../../../types/vfx';
import stormAsset from '../../../assets/vfx/battle/cloud/weather/storm.png';

export const cloudStormSprite: VfxSprite = {
  name: 'cloud-storm',
  image: stormAsset,
  kind: 'aura',
  ...{
    columns: 4,
    rows: 2,
    frames: 8,
    framesPerSecond: 2,
    alignFrames: {
      alphaThreshold: 160,
      rowDensity: 0.65,
      contentWidth: 260,
      padding: 24,
    },
  },
};
