import type { VfxSprite } from '../../../types/vfx';

export const battleGuardBreakingFistSprite: VfxSprite = {
  name: 'battle-guard-breaking-fist',
  image: new URL('../../../assets/vfx/battle/fist/guard-breaking-fist.png', import.meta.url).href,
  kind: 'sweep',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 14,
  clock: 'battle',
};
