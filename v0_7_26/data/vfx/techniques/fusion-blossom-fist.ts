import { blossomAudio } from '../../audio/combat/blossom';
import { fistAudio } from '../../audio/combat/fist';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBlossomFistGroundChainVfx } from '../actions/fusion-blossom-fist-ground-chain';
import { fusionBlossomFistSweepVfx } from '../actions/fusion-blossom-fist-sweep';
import { fusionBlossomFistSprayVfx } from '../actions/fusion-blossom-fist-spray';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBlossomFistSupportSprite } from '../sprites/fusion-blossom-fist-support';

export const fusionBlossomFistVfx: TechniqueVfx = {
  audio: blendCombatAudio(blossomAudio, fistAudio),
  mappings: [
    { type: ['blossom', 'fist'] },
    { type: ['blossom', 'fist'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blossom-fist',
  attack: [fusionBlossomFistGroundChainVfx, fusionBlossomFistSweepVfx, fusionBlossomFistSprayVfx],
  support: [
    {
      name: 'blossom-fist restoration',
      delivery: 'support',
      impact: fusionBlossomFistSupportSprite,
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
    name: 'fusion-blossom-fist',
    layers: [
      {
        sprite: fusionBlossomFistSupportSprite,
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
