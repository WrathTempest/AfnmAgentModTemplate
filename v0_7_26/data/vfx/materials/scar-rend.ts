import type { VfxSprite } from '../../../types/vfx';
import scarRendAsset from '../../../assets/vfx/choreography/neutral/scar-rend.png';

export const scarRend: VfxSprite = {
  name: 'scar-rend',
  // A wound opening at its recipient, not a travelling blade.
  kind: 'burst',
  image: scarRendAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 36,
    y: 40,
    width: 238,
    height: 237,
  },
  pivot: {
    x: 160,
    y: 160,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
