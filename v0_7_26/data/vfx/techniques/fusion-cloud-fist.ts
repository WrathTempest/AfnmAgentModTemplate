import { thunderAudio } from '../../audio/combat/thunder';
import { fistAudio } from '../../audio/combat/fist';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionCloudFistGroundChainVfx } from '../actions/fusion-cloud-fist-ground-chain';
import { fusionCloudFistSweepVfx } from '../actions/fusion-cloud-fist-sweep';
import { fusionCloudFistContactVfx } from '../actions/fusion-cloud-fist-contact';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionCloudFistSupportSprite } from '../sprites/fusion-cloud-fist-support';

export const fusionCloudFistVfx: TechniqueVfx = {
  audio: blendCombatAudio(thunderAudio, fistAudio),
  mappings: [
    { type: ['cloud', 'fist'] },
    { type: ['cloud', 'fist'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-cloud-fist',
  attack: [fusionCloudFistGroundChainVfx, fusionCloudFistSweepVfx, fusionCloudFistContactVfx],
  support: [
    {
      name: 'cloud-fist restoration',
      delivery: 'support',
      impact: fusionCloudFistSupportSprite,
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
    name: 'fusion-cloud-fist',
    layers: [
      {
        sprite: fusionCloudFistSupportSprite,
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
