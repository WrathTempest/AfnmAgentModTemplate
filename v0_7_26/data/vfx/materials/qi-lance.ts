import type { VfxSprite } from '../../../types/vfx';
import qiLanceAsset from '../../../assets/vfx/choreography/neutral/qi-lance.png';

export const qiLance: VfxSprite = {
  name: 'qi-lance',
  kind: 'beam',
  image: qiLanceAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 40,
    y: 16,
    width: 722,
    height: 119,
  },
  pivot: {
    x: 400,
    y: 80,
  },
  framesPerSecond: 5.5,
  clock: 'real',
};
