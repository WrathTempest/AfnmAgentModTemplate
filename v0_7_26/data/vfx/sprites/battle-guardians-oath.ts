import type { VfxSprite } from '../../../types/vfx';

export const battleGuardiansOathSprite: VfxSprite = {
  name: 'battle-guardians-oath',
  image: new URL('../../../assets/vfx/battle/fist/guardians-oath.png', import.meta.url).href,
  kind: 'aura',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 10,
  clock: 'battle',
};
