import type { VfxSprite } from '../../../types/vfx';

export const battlePurgingLanceSprite: VfxSprite = {
  name: 'battle-purging-lance',
  image: new URL('../../../assets/vfx/battle/blood/purging-lance.png', import.meta.url).href,
  kind: 'burst',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 12,
  clock: 'battle',
  pivot: { x: 320, y: 256 },
};
