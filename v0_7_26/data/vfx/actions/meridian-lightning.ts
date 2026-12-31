import type { VfxAction } from '../../../types/vfx';
import { qiLance } from '../materials/qi-lance';
import { lightningSprite } from '../sprites/lightning';

export const meridianLightningVfx: VfxAction = {
  name: 'Meridian Lightning',
  lighting: { colour: '#9eddff' },
  delivery: 'lightning',
  charge: 0.1,
  travel: 0.18,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 0.5,
  count: 1,
  width: {
    base: 2.5,
    perStrength: 2.5,
  },
  strength: 0.5,
  size: 49,
  material: qiLance,
  lightning: {
    jitter: 24,
    segmentLength: 14,
    branches: 4,
    branchLength: 32,
    duration: 0.22,
    glowColour: '#9eddff',
    glowBlur: 2,
  },
  impact: lightningSprite,
};
