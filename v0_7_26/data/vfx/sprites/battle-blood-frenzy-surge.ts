import type { VfxSprite } from '../../../types/vfx';

export const battleBloodFrenzySurgeSprite: VfxSprite = {
  name: 'battle-blood-frenzy-surge',
  image: new URL('../../../assets/vfx/battle/blood/blood-frenzy-surge.png', import.meta.url).href,
  kind: 'aura',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 12,
  clock: 'battle',
};
