import type { VfxSprite } from '../../../types/vfx';

export const goldenForceSprite: VfxSprite = {
  name: 'battle-golden-force',
  image: new URL('../../../assets/vfx/battle/fist/golden-force-impact.png', import.meta.url).href,
  kind: 'burst',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 18,
  clock: 'battle',
};
