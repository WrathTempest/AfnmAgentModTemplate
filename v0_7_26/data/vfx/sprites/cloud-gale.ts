import type { VfxSprite } from '../../../types/vfx';
import galeAsset from '../../../assets/vfx/persistent/cloud/gale.png';

export const cloudGaleSprite: VfxSprite = {
  name: 'cloud-gale',
  image: galeAsset,
  kind: 'aura',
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
};
