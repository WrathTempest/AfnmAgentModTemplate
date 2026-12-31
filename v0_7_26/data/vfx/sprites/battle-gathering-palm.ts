import type { VfxSprite } from '../../../types/vfx';

export const battleGatheringPalmSprite: VfxSprite = {
  name: 'battle-gathering-palm',
  image: new URL('../../../assets/vfx/battle/fist/gathering-palm-vfx.png', import.meta.url).href,
  kind: 'burst',
  blend: 'screen',
  columns: 3,
  rows: 2,
  frames: 6,
  framesPerSecond: 14,
  clock: 'battle',
};
