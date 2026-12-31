import type { VfxSprite } from '../../../types/vfx';

export const goldenBarrierSprite: VfxSprite = {
  name: 'battle-golden-barrier',
  image: new URL('../../../assets/vfx/battle/fist/golden-qi-barrier.png', import.meta.url).href,
  kind: 'aura',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 12,
  clock: 'battle',
};
