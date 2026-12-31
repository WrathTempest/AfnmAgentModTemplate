import type { VfxSprite } from '../../../types/vfx';

export const battleBloodFrenzySprite: VfxSprite = {
  name: 'battle-blood-frenzy',
  image: new URL('../../../assets/vfx/battle/blood/blood-frenzy.png', import.meta.url).href,
  kind: 'sweep',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 12,
  clock: 'battle',
};
