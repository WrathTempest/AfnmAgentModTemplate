import type { VfxSprite } from '../../../types/vfx';

export const battleCoagulatingMendSprite: VfxSprite = {
  name: 'battle-coagulating-mend',
  image: new URL('../../../assets/vfx/battle/blood/coagulating-mend.png', import.meta.url).href,
  kind: 'aura',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 12,
  clock: 'battle',
};
