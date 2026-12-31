import type { VfxSprite } from '../../../types/vfx';
import goldPillarAsset from '../../../assets/vfx/choreography/fist/gold-pillar.png';

export const goldPillar: VfxSprite = {
  name: 'gold-pillar',
  kind: 'ground',
  image: goldPillarAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 84,
    y: 29,
    width: 146,
    height: 245,
  },
  pivot: {
    x: 160,
    y: 254.72,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
