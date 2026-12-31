import { sunAudio } from '../../audio/combat/sun';
import { enlightenmentAudio } from '../../audio/combat/enlightenment';
import { fistAudio } from '../../audio/combat/fist';
import { blendCombatAudio } from '../../audio/combat/blend';
import { originBeamVfx } from '../actions/origin-beam';
import { originConvergeVfx } from '../actions/origin-converge';
import { originGroundChainVfx } from '../actions/origin-ground-chain';
import { originRainVfx } from '../actions/origin-rain';
import type { TechniqueVfx } from '../../../types/vfx';

import { originSupportSprite } from '../sprites/origin-support';

export const originVfx: TechniqueVfx = {
  audio: blendCombatAudio(sunAudio, enlightenmentAudio, fistAudio),
  mappings: [{ type: 'origin' }],
  name: 'origin',
  attack: [originBeamVfx, originConvergeVfx, originGroundChainVfx, originRainVfx],
  support: [
    {
      name: 'Origin restoration',
      delivery: 'support',
      impact: originSupportSprite,
      charge: 0,
      travel: 0,
      hold: 0,
      duration: 1.35,
      width: 0,
      count: 1,
      size: { base: 42, perStrength: 18 },
    },
  ],
  identity: {
    name: 'origin',
    layers: [
      {
        sprite: originSupportSprite,
        layer: 'back',
        x: 0,
        y: -42,
        width: 82,
        height: 94,
        alpha: 0.68,
        sway: 0.025,
        drift: 2,
        frame: 3,
      },
    ],
  },
};
