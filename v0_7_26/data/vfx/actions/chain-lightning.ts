import type { VfxAction } from '../../../types/vfx';
import { stormburstSprite } from '../sprites/stormburst';

export const chainLightningVfx: VfxAction = {
  name: 'Chain Lightning',
  lighting: { colour: '#78caff' },
  delivery: 'lightning-bolt',
  charge: 0.13,
  travel: 0.02,
  hold: 0.65,
  duration: 0.85,
  count: 1,
  width: 4,
  size: 48,
  lightning: {
    jitter: 28,
    segmentLength: 13,
    branches: 5,
    branchLength: 38,
    duration: 0.65,
    glowColour: '#78caff',
    glowBlur: 14,
  },
  impact: stormburstSprite,
};
