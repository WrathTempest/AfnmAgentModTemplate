import type { VfxSprite } from '../../../types/vfx';
import mistScytheAsset from '../../../assets/vfx/choreography/cloud/mist-scythe.png';

export const mistScythe: VfxSprite = {
  name: 'mist-scythe',
  // Forms and dissipates in place. This sheet is local impact art, not flight art.
  kind: 'burst',
  image: mistScytheAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 48,
    y: 47,
    width: 236,
    height: 237,
  },
  pivot: {
    x: 160,
    y: 160,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
