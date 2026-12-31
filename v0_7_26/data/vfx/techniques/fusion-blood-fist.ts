import { bloodAudio } from '../../audio/combat/blood';
import { fistAudio } from '../../audio/combat/fist';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBloodFistSweepVfx } from '../actions/fusion-blood-fist-sweep';
import { fusionBloodFistGroundChainVfx } from '../actions/fusion-blood-fist-ground-chain';
import { fusionBloodFistContactVfx } from '../actions/fusion-blood-fist-contact';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBloodFistSupportSprite } from '../sprites/fusion-blood-fist-support';

export const fusionBloodFistVfx: TechniqueVfx = {
  audio: blendCombatAudio(bloodAudio, fistAudio),
  mappings: [
    { type: ['blood', 'fist'] },
    { type: ['blood', 'fist'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blood-fist',
  attack: [fusionBloodFistSweepVfx, fusionBloodFistGroundChainVfx, fusionBloodFistContactVfx],
  support: [
    {
      name: 'blood-fist restoration',
      delivery: 'support',
      impact: fusionBloodFistSupportSprite,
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
    name: 'fusion-blood-fist',
    layers: [
      {
        sprite: fusionBloodFistSupportSprite,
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
