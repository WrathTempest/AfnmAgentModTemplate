import type { VfxSprite } from '../../../types/vfx';
import frostAsset from '../../../assets/vfx/battle/cloud/weather/frost.png';

export const cloudFrostSprite: VfxSprite = {
  name: 'cloud-frost',
  image: frostAsset,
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
