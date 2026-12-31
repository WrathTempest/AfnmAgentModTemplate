import type { VfxSprite } from '../../../types/vfx';

export const battleGoldenReprisalSprite: VfxSprite = {
  name: 'battle-golden-reprisal',
  image: new URL('../../../assets/vfx/battle/fist/golden-reprisal.png', import.meta.url).href,
  kind: 'aura',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 10,
  clock: 'battle',
};
