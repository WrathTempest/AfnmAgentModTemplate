import type { VfxAction } from '../../../types/vfx';
import { qiLance } from '../materials/qi-lance';
import { lightningSprite } from '../sprites/lightning';

export const gatheringSquallVfx: VfxAction = {
  name: 'Gathering Squall',
  lighting: { colour: '#9eddff' },
  delivery: 'lightning',
  charge: 0.04,
  travel: 0.04,
  hold: 0.14,
  duration: 0.28,
  count: 1,
  width: 1.8,
  size: 25,
  material: qiLance,
  lightning: {
    jitter: 14,
    segmentLength: 18,
    branches: 2,
    branchLength: 20,
    duration: 0.14,
    glowColour: '#9eddff',
    glowBlur: 5,
  },
  impact: lightningSprite,
};
